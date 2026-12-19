<?php

namespace App\Http\Controllers;

use App\Models\Post;
use App\Models\SiteSetting;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PostController extends Controller
{
    public function index(Request $request): Response
    {
        $category = $request->query('category');
        $query = Post::published()->with('author:id,name')->latest('published_at');

        if ($category) {
            $query->where('category', $category);
        }

        $categories = Post::published()->select('category')->distinct()->orderBy('category')->pluck('category');

        return Inertia::render('Posts/Index', [
            'posts' => $query->paginate(9)->withQueryString(),
            'categories' => $categories,
            'currentCategory' => $category,
            'siteSettings' => SiteSetting::allMap(),
        ]);
    }

    public function show(string $slug): Response
    {
        $post = Post::published()
            ->with('author:id,name')
            ->where('slug', $slug)
            ->firstOrFail();

        $relatedPosts = Post::published()
            ->where('id', '!=', $post->id)
            ->latest('published_at')
            ->take(3)
            ->get();

        return Inertia::render('Posts/Show', [
            'post' => $post,
            'relatedPosts' => $relatedPosts,
            'siteSettings' => SiteSetting::allMap(),
        ]);
    }
}
