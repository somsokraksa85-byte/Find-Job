<?php

namespace App\Console\Commands;

use Illuminate\Foundation\Console\ServeCommand as BaseServeCommand;

/**
 * "php artisan serve" with OPcache on, the same as start.bat.
 * The server answers one request at a time, so slow answers also hold up images.
 */
class ServeCommand extends BaseServeCommand
{
    protected function serverCommand()
    {
        $command = parent::serverCommand();

        // Settings go right after the php program: php -d ... -S host:port server.php
        array_splice($command, 1, 0, [
            '-d', 'zend_extension=opcache',
            '-d', 'opcache.enable=1',
            '-d', 'opcache.enable_cli=1',
        ]);

        return $command;
    }
}
