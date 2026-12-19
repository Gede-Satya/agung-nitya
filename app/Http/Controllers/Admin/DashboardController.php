<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Inquiry;
use App\Models\MediaFile;
use App\Models\Post;
use App\Models\Product;
use App\Models\User;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Admin/Dashboard', [
            'stats' => [
                'totalCategories' => Category::count(),
                'activeCategories' => Category::where('is_active', true)->count(),
                'totalProducts' => Product::count(),
                'activeProducts' => Product::where('is_active', true)->count(),
                'totalPosts' => Post::count(),
                'publishedPosts' => Post::where('status', 'published')->count(),
                'totalMedia' => MediaFile::count(),
                'totalUsers' => User::count(),
                'totalInquiries' => Inquiry::count(),
                'newInquiries' => Inquiry::where('status', 'new')->count(),
            ],
            'recentInquiries' => Inquiry::latest()->take(5)->get(),
            'recentProducts' => Product::with('category')->latest()->take(5)->get(),
            'recentPosts' => Post::with('author')->latest()->take(5)->get(),
        ]);
    }
}
