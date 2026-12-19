<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\MediaFile;
use App\Services\MediaUploadService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class MediaController extends Controller
{
    public function index(Request $request): Response
    {
        $search = trim((string) $request->query('q', ''));
        $query = MediaFile::with('uploader:id,name')->latest();

        if ($search !== '') {
            $query->where(function ($q) use ($search) {
                $q->where('original_name', 'like', "%{$search}%")
                    ->orWhere('alt_text', 'like', "%{$search}%");
            });
        }

        return Inertia::render('Admin/Media/Index', [
            'media' => $query->paginate(24)->withQueryString(),
            'filters' => [
                'q' => $search,
            ],
        ]);
    }

    public function store(Request $request, MediaUploadService $uploads): RedirectResponse
    {
        $validated = $request->validate([
            'file' => ['required', 'image', 'mimes:jpg,jpeg,png,webp,gif,svg', 'max:5120'],
            'alt_text' => ['nullable', 'string', 'max:255'],
        ]);

        $uploads->storeUploadedImage(
            $request->file('file'),
            'media',
            $request->user()?->id,
            $validated['alt_text'] ?? null
        );

        return back()->with('success', 'File gambar berhasil diunggah ke Pustaka Media.');
    }

    public function update(Request $request, MediaFile $medium): RedirectResponse
    {
        $validated = $request->validate([
            'alt_text' => ['nullable', 'string', 'max:255'],
        ]);

        $medium->update($validated);

        return back()->with('success', 'Keterangan gambar berhasil diperbarui.');
    }

    public function destroy(MediaFile $medium, MediaUploadService $uploads): RedirectResponse
    {
        $uploads->deleteMediaFile($medium);

        return back()->with('success', 'Media berhasil dihapus dari server.');
    }
}
