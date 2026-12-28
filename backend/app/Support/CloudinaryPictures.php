<?php

namespace App\Support;

use Illuminate\Http\Client\Response;
use Illuminate\Support\Facades\Http;
use League\Flysystem\Config;
use League\Flysystem\FileAttributes;
use League\Flysystem\FilesystemAdapter;
use League\Flysystem\UnableToDeleteFile;
use League\Flysystem\UnableToReadFile;
use League\Flysystem\UnableToRetrieveMetadata;
use League\Flysystem\UnableToWriteFile;

/**
 * Keeps logos, covers, job and article pictures on Cloudinary, because a free server forgets its own files.
 * Everything else, such as CVs, is private and stays on the disk it was on.
 */
class CloudinaryPictures implements FilesystemAdapter
{
    private const FOLDER = 'orkas/';

    /** @param array{cloud: string, key: string, secret: string} $account */
    public function __construct(private array $account, private FilesystemAdapter $files)
    {
    }

    /** cloudinary://key:secret@cloud as copied from Cloudinary, or null if it is not a complete one */
    public static function account(?string $link): ?array
    {
        return preg_match('~^(?:CLOUDINARY_URL=)?cloudinary://(\d+):([\w-]+)@([\w-]+)$~', trim((string) $link, " \t\r\n\"'"), $part)
            ? ['cloud' => $part[3], 'key' => $part[1], 'secret' => $part[2]]
            : null;
    }

    /** The address of a picture for the browser */
    public static function url(string $path): string
    {
        $disk = config('filesystems.disks.public');

        return $disk['driver'] === 'cloudinary' && self::isPicture($path)
            ? self::address($disk['account']['cloud'], $path)
            : url('storage/' . $path);
    }

    private static function isPicture(string $path): bool
    {
        return (bool) preg_match('~^(companies|jobs|articles)/~', $path);
    }

    private static function address(string $cloud, string $path): string
    {
        return "https://res.cloudinary.com/$cloud/image/upload/" . self::FOLDER . $path;
    }

    /** Cloudinary names a picture without .png or .jpg */
    private function id(string $path): string
    {
        return self::FOLDER . preg_replace('~\.\w+$~', '', $path);
    }

    private function api(string $address): string
    {
        return "https://api.cloudinary.com/v1_1/{$this->account['cloud']}/$address";
    }

    /** Uploading and deleting are signed with the secret, which itself is never sent */
    private function signed(array $fields): array
    {
        $fields += ['timestamp' => time()];
        ksort($fields);
        $text = implode('&', array_map(fn ($key, $value) => "$key=$value", array_keys($fields), $fields));

        return $fields + ['api_key' => $this->account['key'], 'signature' => sha1($text . $this->account['secret'])];
    }

    private function look(string $address, array $query = []): Response
    {
        return Http::withBasicAuth($this->account['key'], $this->account['secret'])->timeout(20)->get($this->api($address), $query);
    }

    private function problem(Response $answer): string
    {
        return 'Cloudinary: ' . ($answer->json('error.message') ?? 'error ' . $answer->status());
    }

    /** What Cloudinary says about the account, and whether it refuses the key */
    public function check(): array
    {
        $answer = $this->look('ping');

        return [$answer->successful() ? 'Cloudinary works' : $this->problem($answer), in_array($answer->status(), [401, 403])];
    }

    public function fileExists(string $path): bool
    {
        if (!self::isPicture($path)) {
            return $this->files->fileExists($path);
        }
        $answer = $this->look('resources/image/upload/' . $this->id($path));

        return $answer->status() !== 404 && $answer->throw()->successful();
    }

    public function directoryExists(string $path): bool
    {
        // Folders on Cloudinary appear with their first picture
        return self::isPicture("$path/") || $this->files->directoryExists($path);
    }

    public function write(string $path, string $contents, Config $config): void
    {
        if (!self::isPicture($path)) {
            $this->files->write($path, $contents, $config);

            return;
        }
        $answer = Http::timeout(60)
            ->attach('file', $contents, basename($path))
            ->post($this->api('image/upload'), $this->signed(['public_id' => $this->id($path), 'overwrite' => 'true', 'invalidate' => 'true']));
        if ($answer->failed()) {
            throw UnableToWriteFile::atLocation($path, $this->problem($answer));
        }
    }

    public function writeStream(string $path, $contents, Config $config): void
    {
        self::isPicture($path)
            ? $this->write($path, stream_get_contents($contents), $config)
            : $this->files->writeStream($path, $contents, $config);
    }

    public function read(string $path): string
    {
        if (!self::isPicture($path)) {
            return $this->files->read($path);
        }
        $answer = Http::timeout(20)->get(self::address($this->account['cloud'], $path));
        if ($answer->failed()) {
            throw UnableToReadFile::fromLocation($path, 'Cloudinary: error ' . $answer->status());
        }

        return $answer->body();
    }

    public function readStream(string $path)
    {
        if (!self::isPicture($path)) {
            return $this->files->readStream($path);
        }
        $stream = fopen('php://temp', 'r+');
        fwrite($stream, $this->read($path));
        rewind($stream);

        return $stream;
    }

    public function delete(string $path): void
    {
        if (!self::isPicture($path)) {
            $this->files->delete($path);

            return;
        }
        // A picture that is already gone answers "not found", which is fine
        $answer = Http::timeout(20)->asForm()
            ->post($this->api('image/destroy'), $this->signed(['public_id' => $this->id($path), 'invalidate' => 'true']));
        if ($answer->failed()) {
            throw UnableToDeleteFile::atLocation($path, $this->problem($answer));
        }
    }

    public function deleteDirectory(string $path): void
    {
        $this->files->deleteDirectory($path);
    }

    public function createDirectory(string $path, Config $config): void
    {
        $this->files->createDirectory($path, $config);
    }

    public function setVisibility(string $path, string $visibility): void
    {
        // Pictures are always public
        if (!self::isPicture($path)) {
            $this->files->setVisibility($path, $visibility);
        }
    }

    public function visibility(string $path): FileAttributes
    {
        return self::isPicture($path) ? new FileAttributes($path, null, 'public') : $this->files->visibility($path);
    }

    private function details(string $path): FileAttributes
    {
        $answer = $this->look('resources/image/upload/' . $this->id($path));
        if ($answer->failed()) {
            throw UnableToRetrieveMetadata::create($path, 'details', $this->problem($answer));
        }

        return $this->attributes($path, $answer->json());
    }

    private function attributes(string $path, array $picture): FileAttributes
    {
        $type = ['svg' => 'svg+xml', 'jpg' => 'jpeg'][$picture['format']] ?? $picture['format'];

        return new FileAttributes($path, $picture['bytes'], 'public', strtotime($picture['created_at']), "image/$type");
    }

    public function mimeType(string $path): FileAttributes
    {
        return self::isPicture($path) ? $this->details($path) : $this->files->mimeType($path);
    }

    public function lastModified(string $path): FileAttributes
    {
        return self::isPicture($path) ? $this->details($path) : $this->files->lastModified($path);
    }

    public function fileSize(string $path): FileAttributes
    {
        return self::isPicture($path) ? $this->details($path) : $this->files->fileSize($path);
    }

    public function listContents(string $path, bool $deep): iterable
    {
        foreach ($this->files->listContents($path, $deep) as $item) {
            // Old copies on the server are not used any more
            if (!self::isPicture($item->path())) {
                yield $item;
            }
        }

        $next = null;
        do {
            $answer = $this->look('resources/image/upload', array_filter([
                'prefix' => self::FOLDER . ltrim("$path/", '/'), 'max_results' => 500, 'next_cursor' => $next,
            ]))->throw()->json();
            foreach ($answer['resources'] as $picture) {
                yield $this->attributes(substr($picture['public_id'], strlen(self::FOLDER)) . '.' . $picture['format'], $picture);
            }
            $next = $answer['next_cursor'] ?? null;
        } while ($next);
    }

    public function move(string $source, string $destination, Config $config): void
    {
        $this->copy($source, $destination, $config);
        $this->delete($source);
    }

    public function copy(string $source, string $destination, Config $config): void
    {
        $this->write($destination, $this->read($source), $config);
    }
}
