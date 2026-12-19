<?php

namespace Database\Seeders;

use App\Models\Post;
use App\Models\SiteSetting;
use App\Models\User;
use Illuminate\Database\Seeder;

class CmsSeeder extends Seeder
{
    public function run(): void
    {
        User::where('email', 'admin@agungnitya.co.id')->update([
            'role' => 'super_admin',
            'is_active' => true,
        ]);

        $pilarDefault = [
            [
                'num' => '01 · KOMPUTER & IT',
                'title' => 'Komputer & Perangkat IT',
                'desc' => 'Pengadaan komputer desktop institusi, monitor kantor, dan perangkat keras teknologi penunjang kerja.',
            ],
            [
                'num' => '02 · DAYA & SERVER',
                'title' => 'Daya & Rak Server',
                'desc' => 'Penyediaan UPS (Uninterruptible Power Supply), server rack, dan infrastruktur fisik ruang server.',
            ],
            [
                'num' => '03 · PERLENGKAPAN',
                'title' => 'Perlengkapan Institusi',
                'desc' => 'Peralatan penyimpanan, rak arsip berkas, dan perlengkapan penunjang fasilitas kantor institusi.',
            ],
            [
                'num' => '04 · PEMELIHARAAN',
                'title' => 'Pemeliharaan Hardware',
                'desc' => 'Layanan pemeliharaan teknis perangkat keras untuk memastikan keandalan operasional perangkat kerja.',
            ],
        ];

        $settings = [
            // General & Contact
            ['key' => 'company_name', 'group' => 'general', 'label' => 'Nama Perusahaan', 'type' => 'text', 'value' => 'PT Agung Wijaya Nitya'],
            ['key' => 'company_tagline', 'group' => 'general', 'label' => 'Tagline Header', 'type' => 'text', 'value' => 'PROCUREMENT PARTNER - BADUNG, BALI'],
            ['key' => 'company_address', 'group' => 'general', 'label' => 'Domisili / Alamat', 'type' => 'text', 'value' => 'Kabupaten Badung, Bali'],
            ['key' => 'contact_email', 'group' => 'general', 'label' => 'Email Resmi', 'type' => 'text', 'value' => 'info@agungwijayanitya.com'],
            ['key' => 'contact_phone', 'group' => 'general', 'label' => 'Nomor Telepon / WhatsApp', 'type' => 'text', 'value' => ''],
            ['key' => 'inaproc_url', 'group' => 'general', 'label' => 'Tautan Etalase INAPROC LKPP', 'type' => 'text', 'value' => 'https://katalog.inaproc.id/agung-wijaya-nitya'],

            // Hero & CTA
            ['key' => 'hero_badge', 'group' => 'hero', 'label' => 'Label Atas Hero (Badge)', 'type' => 'text', 'value' => 'PENYEDIA AKTIF UMKK · INAPROC LKPP'],
            ['key' => 'hero_title_line1', 'group' => 'hero', 'label' => 'Judul Hero Baris 1', 'type' => 'text', 'value' => 'Pengadaan'],
            ['key' => 'hero_title_line2', 'group' => 'hero', 'label' => 'Judul Hero Baris 2', 'type' => 'text', 'value' => 'Perangkat IT dan'],
            ['key' => 'hero_title_line3', 'group' => 'hero', 'label' => 'Judul Hero Baris 3', 'type' => 'text', 'value' => 'Perlengkapan Institusi'],
            ['key' => 'hero_subhead', 'group' => 'hero', 'label' => 'Subjudul Hero', 'type' => 'textarea', 'value' => 'Dukungan untuk kebutuhan teknologi dan operasional bisnis maupun institusi.'],
            ['key' => 'hero_cta_primary', 'group' => 'hero', 'label' => 'Teks Tombol Utama Hero', 'type' => 'text', 'value' => 'Minta Penawaran'],
            ['key' => 'hero_cta_secondary', 'group' => 'hero', 'label' => 'Teks Tombol Sekunder Hero', 'type' => 'text', 'value' => 'Buka Katalog INAPROC ↗'],
            ['key' => 'hero_bottom_note', 'group' => 'hero', 'label' => 'Catatan Bawah Hero', 'type' => 'text', 'value' => 'PT Agung Wijaya Nitya · Kabupaten Badung, Bali · Katalog Resmi INAPROC LKPP'],

            // 4 Pillars
            ['key' => 'pilar_eyebrow', 'group' => 'pilar', 'label' => 'Eyebrow Bidang Utama', 'type' => 'text', 'value' => 'BIDANG UTAMA'],
            ['key' => 'pilar_title', 'group' => 'pilar', 'label' => 'Judul Seksi Bidang Utama', 'type' => 'text', 'value' => 'Fokus layanan dan pengadaan institusi.'],
            ['key' => 'pilar_subhead', 'group' => 'pilar', 'label' => 'Subjudul Seksi Bidang Utama', 'type' => 'textarea', 'value' => 'Penyediaan infrastruktur fisik komputasi, proteksi daya, dan sarana operasional kantor instansi.'],
            ['key' => 'pilar_items', 'group' => 'pilar', 'label' => 'Daftar 4 Kartu Bidang Utama (JSON)', 'type' => 'json', 'value' => json_encode($pilarDefault, JSON_UNESCAPED_UNICODE)],

            // Katalog & Kontak
            ['key' => 'katalog_eyebrow', 'group' => 'sections', 'label' => 'Eyebrow Katalog', 'type' => 'text', 'value' => 'KATALOG RESMI LKPP · 16 KATEGORI BARANG INTI'],
            ['key' => 'katalog_title', 'group' => 'sections', 'label' => 'Judul Seksi Katalog', 'type' => 'text', 'value' => 'Katalog Barang Inti & Jenis-Jenisnya.'],
            ['key' => 'katalog_subhead', 'group' => 'sections', 'label' => 'Subjudul Seksi Katalog', 'type' => 'textarea', 'value' => '16 kategori barang inti resmi terdaftar pada etalase INAPROC LKPP. Klik kartu mana saja (misalnya Kamera, Server, atau UPS) untuk langsung membuka spesifikasi teknis beserta seluruh jenis dan tipenya.'],
            ['key' => 'kontak_eyebrow', 'group' => 'sections', 'label' => 'Eyebrow Formulir Kontak', 'type' => 'text', 'value' => 'Layanan Konsultasi & Pengadaan'],
            ['key' => 'kontak_title', 'group' => 'sections', 'label' => 'Judul Formulir Kontak', 'type' => 'text', 'value' => 'Ajukan Permintaan Pengadaan Resmi'],
            ['key' => 'kontak_subhead', 'group' => 'sections', 'label' => 'Subjudul Formulir Kontak', 'type' => 'textarea', 'value' => 'Kirimkan rincian kebutuhan instansi Anda atau hubungi kami di info@agungwijayanitya.com.'],
        ];

        foreach ($settings as $item) {
            SiteSetting::firstOrCreate(
                ['key' => $item['key']],
                $item
            );
        }

        SiteSetting::clearCache();

        $admin = User::where('email', 'admin@agungnitya.co.id')->first();

        Post::firstOrCreate(
            ['slug' => 'panduan-pengadaan-perangkat-it-institusi-melalui-inaproc-lkpp'],
            [
                'user_id' => $admin?->id,
                'title' => 'Panduan Pengadaan Perangkat IT Institusi melalui Etalase INAPROC LKPP',
                'category' => 'Panduan Pengadaan',
                'excerpt' => 'Ringkasan struktur 16 kategori perangkat IT, proteksi daya UPS, server, serta perlengkapan operasional institusi PT Agung Wijaya Nitya pada e-Katalog INAPROC LKPP.',
                'content' => "PT Agung Wijaya Nitya terdaftar sebagai penyedia aktif UMKK pada etalase resmi INAPROC LKPP dari Kabupaten Badung, Bali.\n\nMelalui katalog elektronik tersebut, instansi pemerintahan, fasilitas layanan kesehatan, maupun mitra bisnis dapat menelusuri 16 kategori inti yang mencakup perangkat komputasi (workstation, AIO PC, laptop institusi), infrastruktur server & proteksi daya UPS, jaringan optik, hingga sarana penyimpanan arsip dan lemari keselamatan laboratorium (B3).\n\nUntuk permintaan penawaran harga resmi, penyusunan spesifikasi teknis, atau pengecekan nilai TKDN per unit, silakan kirim rincian kebutuhan melalui formulir pengadaan di halaman utama atau email ke info@agungwijayanitya.com.",
                'cover_image' => '/images/card-server-storage.jpg',
                'status' => 'published',
                'published_at' => now(),
            ]
        );
    }
}
