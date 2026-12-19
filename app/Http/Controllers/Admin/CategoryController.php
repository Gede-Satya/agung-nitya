<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Services\MediaUploadService;
use App\Support\SlugHelper;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CategoryController extends Controller
{
    public function index(Request $request): Response
    {
        $search = trim((string) $request->query('q', ''));
        $status = $request->query('status');

        $query = Category::withCount('products')->orderBy('order_num', 'asc');

        if ($search !== '') {
            $query->where(function ($q) use ($search) {
                $q->where('short_title', 'like', "%{$search}%")
                    ->orWhere('title', 'like', "%{$search}%")
                    ->orWhere('slug', 'like', "%{$search}%");
            });
        }

        if ($status === 'active') {
            $query->where('is_active', true);
        } elseif ($status === 'inactive') {
            $query->where('is_active', false);
        }

        return Inertia::render('Admin/Categories/Index', [
            'categories' => $query->get(),
            'filters' => [
                'q' => $search,
                'status' => $status,
            ],
        ]);
    }

    public function create(): Response
    {
        $nextOrder = ((int) Category::max('order_num')) + 1;

        return Inertia::render('Admin/Categories/Create', [
            'nextOrderNum' => $nextOrder,
        ]);
    }

    public function store(Request $request, MediaUploadService $uploads): RedirectResponse
    {
        $validated = $request->validate([
            'short_title' => ['required', 'string', 'max:100'],
            'title' => ['required', 'string', 'max:150'],
            'subtitle' => ['nullable', 'string', 'max:250'],
            'description' => ['nullable', 'string'],
            'theme' => ['required', 'in:crimson,navy,gold,charcoal,bronze,slate'],
            'cover_image' => ['nullable', 'string', 'max:500'],
            'cover_file' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp,gif,svg', 'max:5120'],
            'sub_types_summary' => ['nullable', 'array'],
            'order_num' => ['required', 'integer', 'min:1', 'max:999'],
            'is_active' => ['boolean'],
        ]);

        if ($request->hasFile('cover_file')) {
            $media = $uploads->storeUploadedImage(
                $request->file('cover_file'),
                'categories',
                $request->user()?->id,
                $validated['short_title']
            );
            $validated['cover_image'] = $media->url;
        }
        unset($validated['cover_file']);

        $validated['slug'] = SlugHelper::unique(Category::class, $validated['short_title']);
        $validated['order_label'] = str_pad((string) $validated['order_num'], 2, '0', STR_PAD_LEFT);
        $validated['is_active'] = $request->boolean('is_active', true);

        Category::create($validated);

        return redirect()->route('admin.categories.index')->with('success', 'Kategori berhasil ditambahkan.');
    }

    public function edit(Category $category): Response
    {
        return Inertia::render('Admin/Categories/Edit', [
            'category' => $category,
        ]);
    }

    public function update(Request $request, Category $category, MediaUploadService $uploads): RedirectResponse
    {
        $validated = $request->validate([
            'short_title' => ['required', 'string', 'max:100'],
            'title' => ['required', 'string', 'max:150'],
            'subtitle' => ['nullable', 'string', 'max:250'],
            'description' => ['nullable', 'string'],
            'theme' => ['required', 'in:crimson,navy,gold,charcoal,bronze,slate'],
            'cover_image' => ['nullable', 'string', 'max:500'],
            'cover_file' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp,gif,svg', 'max:5120'],
            'sub_types_summary' => ['nullable', 'array'],
            'order_num' => ['required', 'integer', 'min:1', 'max:999'],
            'is_active' => ['boolean'],
        ]);

        if ($request->hasFile('cover_file')) {
            $media = $uploads->storeUploadedImage(
                $request->file('cover_file'),
                'categories',
                $request->user()?->id,
                $validated['short_title']
            );
            $validated['cover_image'] = $media->url;
        }
        unset($validated['cover_file']);

        $validated['slug'] = SlugHelper::unique(Category::class, $validated['short_title'], $category->id);
        $validated['order_label'] = str_pad((string) $validated['order_num'], 2, '0', STR_PAD_LEFT);
        $validated['is_active'] = $request->boolean('is_active');

        $category->update($validated);

        return redirect()->route('admin.categories.index')->with('success', 'Kategori berhasil diperbarui.');
    }

    public function toggleStatus(Category $category): RedirectResponse
    {
        $category->update(['is_active' => ! $category->is_active]);

        return back()->with('success', 'Status kategori berhasil diperbarui.');
    }

    public function destroy(Category $category): RedirectResponse
    {
        $category->delete();

        return redirect()->route('admin.categories.index')->with('success', 'Kategori berhasil dihapus.');
    }
}
