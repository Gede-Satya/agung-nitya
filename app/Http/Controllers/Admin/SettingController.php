<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\SiteSetting;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class SettingController extends Controller
{
    public function index(): Response
    {
        $map = SiteSetting::allMap();
        $pilarItems = json_decode($map['pilar_items'] ?? '[]', true);
        if (! is_array($pilarItems)) {
            $pilarItems = [];
        }

        return Inertia::render('Admin/Settings/Index', [
            'settings' => $map,
            'pilarItems' => $pilarItems,
        ]);
    }

    public function update(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'settings' => ['required', 'array'],
            'settings.*' => ['nullable', 'string', 'max:5000'],
            'pilar_items' => ['nullable', 'array'],
            'pilar_items.*.num' => ['required_with:pilar_items', 'string', 'max:60'],
            'pilar_items.*.title' => ['required_with:pilar_items', 'string', 'max:120'],
            'pilar_items.*.desc' => ['required_with:pilar_items', 'string', 'max:600'],
        ]);

        $allowedMeta = [
            'company_name' => ['general', 'Nama Perusahaan', 'text'],
            'company_tagline' => ['general', 'Tagline Header', 'text'],
            'company_address' => ['general', 'Domisili / Alamat', 'text'],
            'contact_email' => ['general', 'Email Resmi', 'text'],
            'contact_phone' => ['general', 'Nomor Telepon / WhatsApp', 'text'],
            'inaproc_url' => ['general', 'Tautan Etalase INAPROC LKPP', 'text'],
            'hero_badge' => ['hero', 'Label Atas Hero (Badge)', 'text'],
            'hero_title_line1' => ['hero', 'Judul Hero Baris 1', 'text'],
            'hero_title_line2' => ['hero', 'Judul Hero Baris 2', 'text'],
            'hero_title_line3' => ['hero', 'Judul Hero Baris 3', 'text'],
            'hero_subhead' => ['hero', 'Subjudul Hero', 'textarea'],
            'hero_cta_primary' => ['hero', 'Teks Tombol Utama Hero', 'text'],
            'hero_cta_secondary' => ['hero', 'Teks Tombol Sekunder Hero', 'text'],
            'hero_bottom_note' => ['hero', 'Catatan Bawah Hero', 'text'],
            'pilar_eyebrow' => ['pilar', 'Eyebrow Bidang Utama', 'text'],
            'pilar_title' => ['pilar', 'Judul Seksi Bidang Utama', 'text'],
            'pilar_subhead' => ['pilar', 'Subjudul Seksi Bidang Utama', 'textarea'],
            'katalog_eyebrow' => ['sections', 'Eyebrow Katalog', 'text'],
            'katalog_title' => ['sections', 'Judul Seksi Katalog', 'text'],
            'katalog_subhead' => ['sections', 'Subjudul Seksi Katalog', 'textarea'],
            'kontak_eyebrow' => ['sections', 'Eyebrow Formulir Kontak', 'text'],
            'kontak_title' => ['sections', 'Judul Formulir Kontak', 'text'],
            'kontak_subhead' => ['sections', 'Subjudul Formulir Kontak', 'textarea'],
        ];

        foreach ($validated['settings'] as $key => $value) {
            if (! isset($allowedMeta[$key])) {
                continue;
            }
            [$group, $label, $type] = $allowedMeta[$key];
            SiteSetting::updateOrCreate(
                ['key' => $key],
                [
                    'group' => $group,
                    'label' => $label,
                    'type' => $type,
                    'value' => $value ?? '',
                ]
            );
        }

        if (isset($validated['pilar_items'])) {
            SiteSetting::updateOrCreate(
                ['key' => 'pilar_items'],
                [
                    'group' => 'pilar',
                    'label' => 'Daftar 4 Kartu Bidang Utama (JSON)',
                    'type' => 'json',
                    'value' => json_encode(array_values($validated['pilar_items']), JSON_UNESCAPED_UNICODE),
                ]
            );
        }

        SiteSetting::clearCache();

        return back()->with('success', 'Pengaturan situs berhasil disimpan dan langsung aktif di halaman publik.');
    }
}
