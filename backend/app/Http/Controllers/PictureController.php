<?php

namespace App\Http\Controllers;

use App\Support\CloudinaryPictures;
use Illuminate\Support\Facades\Storage;
use League\Flysystem\UnableToReadFile;
use Symfony\Component\Mime\MimeTypes;

class PictureController extends Controller
{
    /** Shows a public picture from wherever uploads are kept */
    public function __invoke(string $path)
    {
        // Old links keep working when the pictures are on Cloudinary
        if (config('filesystems.disks.public.driver') === 'cloudinary') {
            return redirect()->away(CloudinaryPictures::url($path));
        }

        try {
            $picture = Storage::disk('public')->get($path);
        } catch (UnableToReadFile) {
            $picture = null;
        }
        abort_if($picture === null, 404);

        return response($picture, 200, [
            'Content-Type' => MimeTypes::getDefault()->getMimeTypes(pathinfo($path, PATHINFO_EXTENSION))[0] ?? 'application/octet-stream',
            'Cache-Control' => 'public, max-age=604800',
            'X-Content-Type-Options' => 'nosniff',
            // An SVG opened on its own may not run scripts
            'Content-Security-Policy' => "default-src 'none'; style-src 'unsafe-inline'; img-src data:; sandbox",
        ]);
    }
}
