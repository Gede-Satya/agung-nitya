<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\SiteSetting;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CatalogController extends Controller
{
    public function index(Request $request): Response
    {
        $search = trim((string) $request->query('q', ''));

        $query = Category::where('is_active', true)
            ->with(['products' => fn ($q) => $q->where('is_active', true)->orderBy('order_num', 'asc')])
            ->orderBy('order_num', 'asc');

        if ($search !== '') {
            $term = '%'.$search.'%';
            $query->where(function ($outer) use ($term) {
                $outer->where('title', 'like', $term)
                    ->orWhere('short_title', 'like', $term)
                    ->orWhere('subtitle', 'like', $term)
                    ->orWhere('description', 'like', $term)
                    ->orWhereHas('products', function ($pq) use ($term) {
                        $pq->where('is_active', true)
                            ->where(function ($inner) use ($term) {
                                $inner->where('name', 'like', $term)
                                    ->orWhere('brand', 'like', $term)
                                    ->orWhere('sku', 'like', $term)
                                    ->orWhere('specs', 'like', $term);
                            });
                    });
            });
        }

        return Inertia::render('Catalog/Index', [
            'categories' => $query->get(),
            'search' => $search,
            'siteSettings' => SiteSetting::allMap(),
        ]);
    }

    public function show(string $slug): Response
    {
        $category = Category::where('slug', $slug)
            ->where('is_active', true)
            ->with(['products' => fn ($q) => $q->where('is_active', true)->orderBy('order_num', 'asc')])
            ->firstOrFail();

        $allCategories = Category::where('is_active', true)
            ->orderBy('order_num', 'asc')
            ->get(['id', 'slug', 'order_label', 'short_title', 'title', 'cover_image']);

        return Inertia::render('Catalog/Show', [
            'category' => $category,
            'allCategories' => $allCategories,
            'siteSettings' => SiteSetting::allMap(),
        ]);
    }
}
