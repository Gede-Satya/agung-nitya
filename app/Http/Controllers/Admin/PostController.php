<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Post;
use App\Services\MediaUploadService;
use App\Support\SlugHelper;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PostController extends Controller
{
    public function index(Request $request): Response
    {
        $search = trim((string) $request->query('q', ''));
        $status = $request->query('status');
        $category = $request->query('category');

        $query = Post::with('author:id,name')->latest();

        if ($search !== '') {
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                    ->orWhere('excerpt', 'like', "%{$search}%")
                    ->orWhere('slug', 'like', "%{$search}%");
            });
        }

        if ($status && in_array($status, ['draft', 'published', 'archived'], true)) {
            $query->where('status', $status);
        }

        if ($category) {
            $query->where('category', $category);
        }

        $categories = Post::query()->select('category')->distinct()->orderBy('category')->pluck('category');

        return Inertia::render('Admin/Posts/Index', [
            'posts' => $query->paginate(12)->withQueryString(),
            'categories' => $categories,
            'filters' => [
                'q' => $search,
                'status' => $status,
                'category' => $category,
            ],
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Admin/Posts/Create');
    }

    public function store(Request $request, MediaUploadService $uploads): RedirectResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'slug' => ['nullable', 'string', 'max:255'],
            'category' => ['required', 'string', 'max:80'],
            'excerpt' => ['nullable', 'string', 'max:1000'],
            'content' => ['required', 'string'],
            'cover_image' => ['nullable', 'string', 'max:500'],
            'cover_file' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp,gif,svg', 'max:5120'],
            'status' => ['required', 'in:draft,published,archived'],
        ]);

        if ($request->hasFile('cover_file')) {
            $media = $uploads->storeUploadedImage(
                $request->file('cover_file'),
                'posts',
                $request->user()?->id,
                $validated['title']
            );
            $validated['cover_image'] = $media->url;
        }
        unset($validated['cover_file']);

        $slugSource = trim((string) ($validated['slug'] ?? '')) ?: $validated['title'];
        $validated['slug'] = SlugHelper::unique(Post::class, $slugSource);
        $validated['user_id'] = $request->user()?->id;
        $validated['published_at'] = $validated['status'] === 'published' ? now() : null;

        Post::create($validated);

        return redirect()->route('admin.posts.index')->with('success', 'Artikel berhasil ditambahkan.');
    }

    public function edit(Post $post): Response
    {
        return Inertia::render('Admin/Posts/Edit', [
            'post' => $post,
        ]);
    }

    public function update(Request $request, Post $post, MediaUploadService $uploads): RedirectResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'slug' => ['nullable', 'string', 'max:255'],
            'category' => ['required', 'string', 'max:80'],
            'excerpt' => ['nullable', 'string', 'max:1000'],
            'content' => ['required', 'string'],
            'cover_image' => ['nullable', 'string', 'max:500'],
            'cover_file' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp,gif,svg', 'max:5120'],
            'status' => ['required', 'in:draft,published,archived'],
        ]);

        if ($request->hasFile('cover_file')) {
            $media = $uploads->storeUploadedImage(
                $request->file('cover_file'),
                'posts',
                $request->user()?->id,
                $validated['title']
            );
            $validated['cover_image'] = $media->url;
        }
        unset($validated['cover_file']);

        $slugSource = trim((string) ($validated['slug'] ?? '')) ?: $validated['title'];
        $validated['slug'] = SlugHelper::unique(Post::class, $slugSource, $post->id);

        if ($validated['status'] === 'published' && $post->published_at === null) {
            $validated['published_at'] = now();
        }

        $post->update($validated);

        return redirect()->route('admin.posts.index')->with('success', 'Artikel berhasil diperbarui.');
    }

    public function toggleStatus(Post $post): RedirectResponse
    {
        $nextStatus = $post->status === 'published' ? 'draft' : 'published';
        $post->update([
            'status' => $nextStatus,
            'published_at' => $nextStatus === 'published' ? ($post->published_at ?? now()) : $post->published_at,
        ]);

        return back()->with('success', $nextStatus === 'published' ? 'Artikel dipublikasikan.' : 'Artikel dikembalikan ke draf.');
    }

    public function destroy(Post $post): RedirectResponse
    {
        $post->delete();

        return redirect()->route('admin.posts.index')->with('success', 'Artikel berhasil dihapus.');
    }
}
