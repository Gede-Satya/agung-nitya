<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Inquiry;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class InquiryController extends Controller
{
    public function index(Request $request): Response
    {
        $status = $request->query('status');
        $search = trim((string) $request->query('q', ''));
        $query = Inquiry::latest();

        if ($status) {
            $query->where('status', $status);
        }

        if ($search !== '') {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('agency_name', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%")
                    ->orWhere('message', 'like', "%{$search}%");
            });
        }

        $inquiries = $query->paginate(15)->withQueryString();

        return Inertia::render('Admin/Inquiries/Index', [
            'inquiries' => $inquiries,
            'currentStatus' => $status,
            'searchQuery' => $search,
            'statusCounts' => [
                'all' => Inquiry::count(),
                'new' => Inquiry::where('status', 'new')->count(),
                'read' => Inquiry::where('status', 'read')->count(),
                'followed_up' => Inquiry::where('status', 'followed_up')->count(),
                'archived' => Inquiry::where('status', 'archived')->count(),
            ],
        ]);
    }

    public function updateStatus(Request $request, Inquiry $inquiry): RedirectResponse
    {
        $validated = $request->validate([
            'status' => ['required', 'in:new,read,followed_up,archived'],
            'admin_notes' => ['nullable', 'string', 'max:5000'],
        ]);

        $inquiry->update($validated);

        return back()->with('success', 'Data permintaan berhasil diperbarui.');
    }

    public function destroy(Inquiry $inquiry): RedirectResponse
    {
        $inquiry->delete();

        return back()->with('success', 'Pesan berhasil dihapus.');
    }
}
