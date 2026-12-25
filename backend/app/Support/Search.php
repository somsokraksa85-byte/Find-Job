<?php

namespace App\Support;

use Illuminate\Support\Facades\DB;

class Search
{
    /**
     * The "contains" operator that ignores upper/lower case.
     * SQLite and MySQL do this with LIKE; PostgreSQL needs ILIKE.
     */
    public static function like(): string
    {
        return DB::connection()->getDriverName() === 'pgsql' ? 'ILIKE' : 'LIKE';
    }
}
