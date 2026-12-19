<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\Post;
use App\Models\SiteSetting;
use Inertia\Inertia;
use Inertia\Response;

class HomeController extends Controller
{
    public function index(): Response
    {
        $categories = Category::with(['products' => function ($query) {
            $query->where('is_active', true)->orderBy('order_num', 'asc');
        }])
            ->where('is_active', true)
            ->orderBy('order_num', 'asc')
            ->get();

        $latestPosts = Post::published()
            ->with('author:id,name')
            ->latest('published_at')
            ->take(3)
            ->get();

        return Inertia::render('Home', [
            'categories' => $categories,
            'siteSettings' => SiteSetting::allMap(),
            'latestPosts' => $latestPosts,
        ]);
    }
}
