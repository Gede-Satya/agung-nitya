<?php

namespace App\Services;

use App\Models\MediaFile;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

class MediaUploadService
{
    public function storeUploadedImage(
        UploadedFile $file,
        string $directory = 'media',
        ?int $userId = null,
        ?string $altText = null
    ): MediaFile {
        $path = $file->store($directory, 'uploads');

        return MediaFile::create([
            'user_id' => $userId,
            'original_name' => $file->getClientOriginalName(),
            'file_path' => $path,
            'url' => '/uploads/'.$path,
            'mime_type' => $file->getMimeType() ?: $file->getClientMimeType(),
            'size_bytes' => (int) ($file->getSize() ?: 0),
            'alt_text' => $altText ?: pathinfo($file->getClientOriginalName(), PATHINFO_FILENAME),
        ]);
    }

    public function deleteMediaFile(MediaFile $media): void
    {
        if ($media->file_path && Storage::disk('uploads')->exists($media->file_path)) {
            Storage::disk('uploads')->delete($media->file_path);
        }

        $media->delete();
    }
}
