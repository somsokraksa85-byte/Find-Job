<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Database\Connection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Throwable;

/**
 * Moves the project from the SQLite file to PostgreSQL.
 * The SQLite file is only read, and .env is changed last, after every row is checked.
 */
class ConnectPostgres extends Command
{
    protected $signature = 'db:connect-postgres
        {--host=127.0.0.1} {--port=} {--user=} {--database=}
        {--sqlite= : SQLite file to copy (default: database/database.sqlite)}';

    protected $description = 'Create a PostgreSQL database, copy the SQLite data into it and switch .env';

    public function handle(): int
    {
        $file = $this->option('sqlite') ?: database_path('database.sqlite');
        if (! is_file($file)) {
            $this->error("SQLite file not found: {$file}");

            return self::FAILURE;
        }

        $target = [
            'host' => $this->option('host'),
            'port' => $this->option('port') ?: $this->ask('PostgreSQL port (version 19 = 5432, version 15 = 5433)', '5432'),
            'username' => $this->option('user') ?: $this->ask('PostgreSQL user', 'postgres'),
            'password' => getenv('PGPASSWORD') !== false
                ? getenv('PGPASSWORD')
                : (string) $this->secret('PostgreSQL password (it stays hidden while you type)'),
        ];
        $database = $this->option('database') ?: $this->ask('Database name (capital letters matter)', 'Orkas');

        if (! preg_match('/^[A-Za-z_][A-Za-z0-9_]{0,62}$/', $database)) {
            $this->error('Use only letters, numbers and _ in the database name.');

            return self::FAILURE;
        }

        try {
            $server = $this->connect('pg_server', $target + ['database' => 'postgres']);
            if (! $server->selectOne('select 1 from pg_database where datname = ?', [$database])) {
                $server->statement("create database \"{$database}\" encoding 'UTF8' template template0");
                $this->info("Database \"{$database}\" created.");
            }
            $pg = $this->connect('pg_target', $target + ['database' => $database]);
        } catch (Throwable $e) {
            $this->error('Could not connect to PostgreSQL. Check the port, user and password.');
            $this->line($e->getMessage());

            return self::FAILURE;
        }

        // Never touch a database that already holds something
        $tables = $pg->selectOne("select count(*) as n from pg_tables where schemaname = 'public'")->n;
        if ($tables > 0 && (! Schema::connection('pg_target')->hasTable('migrations')
            || ! Schema::connection('pg_target')->hasTable('users') || $pg->table('users')->exists())) {
            $this->error("Database \"{$database}\" already has data. Nothing was changed. Run again with another name.");

            return self::FAILURE;
        }

        config(['database.connections.sqlite_source' => [
            'driver' => 'sqlite', 'database' => $file, 'prefix' => '', 'foreign_key_constraints' => false,
        ]]);
        $sqlite = DB::connection('sqlite_source');

        try {
            if ($this->call('migrate', ['--database' => 'pg_target', '--force' => true]) !== self::SUCCESS) {
                return self::FAILURE;
            }
            $order = $this->tablesInOrder($sqlite);
            $pg->transaction(fn () => $this->copyAll($sqlite, $pg, $order));
        } catch (Throwable $e) {
            $this->error('The copy failed. The website still uses the old database.');
            $this->line($e->getMessage());

            return self::FAILURE;
        }

        $this->switchEnv($target + ['database' => $database]);
        $this->info('Done. The website now uses PostgreSQL. Your old SQLite file is still there as a backup.');

        return self::SUCCESS;
    }

    private function connect(string $name, array $settings): Connection
    {
        config(["database.connections.{$name}" => ['url' => null] + $settings + config('database.connections.pgsql')]);
        DB::purge($name);
        DB::connection($name)->getPdo();

        return DB::connection($name);
    }

    /** Parent tables first, so foreign keys are always satisfied. */
    private function tablesInOrder(Connection $sqlite): array
    {
        $left = [];
        foreach ($sqlite->select("select name from sqlite_master where type = 'table' and name not like 'sqlite_%' and name <> 'migrations'") as $row) {
            $parents = array_map(fn ($key) => $key->table, $sqlite->select("pragma foreign_key_list(\"{$row->name}\")"));
            $left[$row->name] = array_diff($parents, [$row->name]);
        }

        $order = [];
        while ($left) {
            $ready = array_keys(array_filter($left, fn ($parents) => ! array_diff($parents, $order)));
            if (! $ready) {
                throw new \RuntimeException('Tables depend on each other: '.implode(', ', array_keys($left)));
            }
            $order = array_merge($order, $ready);
            $left = array_diff_key($left, array_flip($ready));
        }

        return $order;
    }

    private function copyAll(Connection $sqlite, Connection $pg, array $order): void
    {
        // Rows that the migrations themselves added are replaced by the real ones
        foreach (array_reverse($order) as $table) {
            $pg->table($table)->delete();
        }

        foreach ($order as $table) {
            foreach ($sqlite->table($table)->orderBy('rowid')->cursor()->chunk(200) as $rows) {
                $pg->table($table)->insert($rows->map(fn ($row) => (array) $row)->values()->all());
            }

            [$before, $after] = [$sqlite->table($table)->count(), $pg->table($table)->count()];
            if ($before !== $after) {
                throw new \RuntimeException("{$table}: {$before} rows before, {$after} after.");
            }
            $this->line("  {$table}: {$after}");

            // New rows must continue after the highest copied id
            $sequence = Schema::connection('pg_target')->hasColumn($table, 'id')
                ? $pg->selectOne("select pg_get_serial_sequence(?, 'id') as name", [$table])->name
                : null;
            if ($sequence && $max = $pg->table($table)->max('id')) {
                $pg->select('select setval(?::regclass, ?)', [$sequence, $max]);
            }
        }
    }

    private function switchEnv(array $target): void
    {
        $path = $this->laravel->environmentFilePath();
        $env = file_get_contents($path);
        $backup = $path.'.sqlite-backup';
        if (! is_file($backup)) {
            file_put_contents($backup, $env);
        }

        $quote = fn ($value) => '"'.addcslashes($value, '\\"$').'"';
        $block = implode("\n", [
            'DB_CONNECTION=pgsql',
            'DB_HOST='.$target['host'],
            'DB_PORT='.$target['port'],
            'DB_DATABASE='.$target['database'],
            'DB_USERNAME='.$quote($target['username']),
            'DB_PASSWORD='.$quote($target['password']),
        ]);

        $rest = preg_replace('/^#?[ \t]*(DB_(CONNECTION|HOST|PORT|DATABASE|USERNAME|PASSWORD)|DATABASE_URL)=.*\R?/m', '', $env);
        file_put_contents($path, rtrim($rest)."\n\n".$block."\n");
    }
}
