<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Inquiry;
use App\Models\MediaFile;
use App\Models\Post;
use App\Models\Product;
use App\Models\User;
use Database\Seeders\CatalogSeeder;
use Database\Seeders\CmsSeeder;
use Illuminate\Foundation\Http\Middleware\ValidateCsrfToken;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class AdminCmsCrudTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->startSession();
        session()->put('_token', 'cms-test-csrf');
        $this->withHeader('X-CSRF-TOKEN', 'cms-test-csrf');
    }

    private function tinyPng(string $name = 'sample.png'): UploadedFile
    {
        $png = base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=');

        return UploadedFile::fake()->createWithContent($name, $png);
    }

    public function test_guest_is_redirected_to_login_from_admin_routes(): void
    {
        $this->get('/admin')->assertRedirect('/login');
        $this->get('/admin/dashboard')->assertRedirect('/login');
        $this->get('/admin/posts')->assertRedirect('/login');
        $this->get('/admin/settings')->assertRedirect('/login');
    }

    public function test_seeded_admin_can_login_and_inactive_user_is_blocked(): void
    {
        $this->seed([CatalogSeeder::class, CmsSeeder::class]);

        $this->post('/login', [
            'email' => 'admin@agungnitya.co.id',
            'password' => 'admin12345',
        ])->assertRedirect('/dashboard');

        $this->assertAuthenticated();
        $this->withHeader('X-CSRF-TOKEN', session()->token())
            ->post('/logout')
            ->assertRedirect('/');
        $this->assertGuest();

        $inactive = User::factory()->create([
            'role' => 'editor',
            'is_active' => false,
        ]);

        $this->withHeader('X-CSRF-TOKEN', session()->token())
            ->post('/login', [
                'email' => $inactive->email,
                'password' => 'password',
            ])->assertSessionHasErrors('email');

        $this->assertGuest();
    }

    public function test_full_cms_crud_for_categories_products_posts_media_inquiries_settings_and_users(): void
    {
        Storage::fake('uploads');
        $this->seed([CatalogSeeder::class, CmsSeeder::class]);

        $admin = User::where('email', 'admin@agungnitya.co.id')->firstOrFail();
        $this->actingAs($admin);

        // 1. Dashboard & public pages load 200
        $this->get('/admin/dashboard')->assertOk();
        $this->get('/')->assertOk();
        $this->get('/artikel')->assertOk();

        // 2. Categories CRUD + toggle
        $this->post('/admin/categories', [
            'short_title' => 'Kategori Uji CMS',
            'title' => 'Judul Lengkap Kategori Uji CMS',
            'subtitle' => 'Ringkasan Kategori',
            'description' => 'Deskripsi lengkap kategori uji.',
            'theme' => 'navy',
            'cover_file' => $this->tinyPng('cat-cover.png'),
            'sub_types_summary' => ['Tipe A', 'Tipe B'],
            'order_num' => 17,
            'is_active' => true,
        ])->assertRedirect(route('admin.categories.index'));

        $category = Category::where('short_title', 'Kategori Uji CMS')->firstOrFail();
        $this->assertTrue($category->is_active);
        $this->assertStringStartsWith('/uploads/categories/', (string) $category->cover_image);

        $this->put("/admin/categories/{$category->id}", [
            'short_title' => 'Kategori Uji Revisi',
            'title' => 'Judul Revisi',
            'subtitle' => 'Sub Revisi',
            'description' => 'Desc Revisi',
            'theme' => 'slate',
            'order_num' => 18,
            'is_active' => true,
        ])->assertRedirect(route('admin.categories.index'));

        $this->assertSame('Kategori Uji Revisi', $category->fresh()->short_title);
        $this->patch("/admin/categories/{$category->id}/toggle")->assertRedirect();
        $this->assertFalse($category->fresh()->is_active);

        // 3. Products CRUD + toggle
        $this->post('/admin/products', [
            'category_id' => $category->id,
            'name' => 'UPS Rackmount Uji 5kVA',
            'brand' => 'APC',
            'sku' => 'UPS-UJI-5K',
            'price' => 45000000,
            'tkdn_percent' => 42.5,
            'specs' => '5000VA Pure Sine Wave',
            'image_file' => $this->tinyPng('prod.png'),
            'inaproc_url' => 'https://katalog.inaproc.id/agung-wijaya-nitya',
            'order_num' => 1,
            'is_active' => true,
        ])->assertRedirect(route('admin.products.index'));

        $product = Product::where('sku', 'UPS-UJI-5K')->firstOrFail();
        $this->put("/admin/products/{$product->id}", [
            'category_id' => $category->id,
            'name' => 'UPS Rackmount Uji 6kVA',
            'brand' => 'APC',
            'sku' => 'UPS-UJI-5K',
            'price' => 49000000,
            'tkdn_percent' => 44.0,
            'specs' => '6000VA Pure Sine Wave',
            'inaproc_url' => 'https://katalog.inaproc.id/agung-wijaya-nitya',
            'order_num' => 2,
            'is_active' => true,
        ])->assertRedirect(route('admin.products.index'));

        $this->assertSame('UPS Rackmount Uji 6kVA', $product->fresh()->name);
        $this->patch("/admin/products/{$product->id}/toggle")->assertRedirect();
        $this->assertFalse($product->fresh()->is_active);
        $this->delete("/admin/products/{$product->id}")->assertRedirect(route('admin.products.index'));
        $this->assertDatabaseMissing('products', ['id' => $product->id]);

        // Delete category after product test
        $this->delete("/admin/categories/{$category->id}")->assertRedirect(route('admin.categories.index'));
        $this->assertDatabaseMissing('categories', ['id' => $category->id]);

        // 4. Posts / Artikel CRUD + public view + toggle
        $this->post('/admin/posts', [
            'title' => 'Artikel Panduan Pengadaan CMS',
            'category' => 'Panduan',
            'excerpt' => 'Ringkasan panduan.',
            'content' => 'Isi lengkap artikel panduan pengadaan perangkat IT.',
            'cover_file' => $this->tinyPng('post-cover.png'),
            'status' => 'published',
        ])->assertRedirect(route('admin.posts.index'));

        $post = Post::where('title', 'Artikel Panduan Pengadaan CMS')->firstOrFail();
        $this->get("/artikel/{$post->slug}")->assertOk();

        $this->put("/admin/posts/{$post->id}", [
            'title' => 'Artikel Panduan Pengadaan Revisi',
            'slug' => $post->slug,
            'category' => 'Berita',
            'excerpt' => 'Ringkasan revisi.',
            'content' => 'Konten revisi lengkap.',
            'status' => 'published',
        ])->assertRedirect(route('admin.posts.index'));
        $this->assertSame('Artikel Panduan Pengadaan Revisi', $post->fresh()->title);

        $this->patch("/admin/posts/{$post->id}/toggle")->assertRedirect();
        $this->assertSame('draft', $post->fresh()->status);
        $this->delete("/admin/posts/{$post->id}")->assertRedirect(route('admin.posts.index'));
        $this->assertDatabaseMissing('posts', ['id' => $post->id]);

        // 5. Media Library CRUD
        $this->post('/admin/media', [
            'file' => $this->tinyPng('library-item.png'),
            'alt_text' => 'Gambar Library Awal',
        ])->assertRedirect();

        $media = MediaFile::where('original_name', 'library-item.png')->firstOrFail();
        Storage::disk('uploads')->assertExists($media->file_path);

        $this->patch("/admin/media/{$media->id}", [
            'alt_text' => 'Gambar Library Revisi',
        ])->assertRedirect();
        $this->assertSame('Gambar Library Revisi', $media->fresh()->alt_text);

        $this->delete("/admin/media/{$media->id}")->assertRedirect();
        $this->assertDatabaseMissing('media_files', ['id' => $media->id]);
        Storage::disk('uploads')->assertMissing($media->file_path);

        // 6. Inquiries CRM
        $this->post('/inquiry', [
            'name' => 'Budi Santoso',
            'agency_name' => 'RSUD Bali',
            'email' => 'pengadaan@rsudbali.go.id',
            'phone' => '08123456789',
            'message' => 'Mohon penawaran server 2U.',
        ])->assertRedirect();

        $inquiry = Inquiry::where('email', 'pengadaan@rsudbali.go.id')->firstOrFail();
        $this->patch("/admin/inquiries/{$inquiry->id}/status", [
            'status' => 'followed_up',
            'admin_notes' => 'Penawaran dikirim via email.',
        ])->assertRedirect();
        $this->assertSame('followed_up', $inquiry->fresh()->status);
        $this->assertSame('Penawaran dikirim via email.', $inquiry->fresh()->admin_notes);

        $this->delete("/admin/inquiries/{$inquiry->id}")->assertRedirect();
        $this->assertDatabaseMissing('inquiries', ['id' => $inquiry->id]);

        // 7. Site Settings live-wired to homepage
        $this->put('/admin/settings', [
            'settings' => [
                'hero_badge' => 'PENYEDIA RESMI TERVERIFIKASI LKPP',
                'katalog_title' => 'Etalase Resmi 16 Kategori',
            ],
            'pilar_items' => [
                ['num' => '01 · KOMPUTER', 'title' => 'Komputer Institusi', 'desc' => 'Deskripsi uji 1'],
                ['num' => '02 · DAYA', 'title' => 'Daya UPS', 'desc' => 'Deskripsi uji 2'],
                ['num' => '03 · ARSIP', 'title' => 'Perlengkapan', 'desc' => 'Deskripsi uji 3'],
                ['num' => '04 · JASA', 'title' => 'Pemeliharaan', 'desc' => 'Deskripsi uji 4'],
            ],
        ])->assertRedirect();

        $homeResp = $this->get('/')->assertOk();
        $homeResp->assertSee('PENYEDIA RESMI TERVERIFIKASI LKPP');
        $homeResp->assertSee('Etalase Resmi 16 Kategori');

        // 8. Users CRUD + self-protection
        $this->post('/admin/users', [
            'name' => 'Editor Konten',
            'email' => 'editor@agungnitya.co.id',
            'role' => 'editor',
            'is_active' => true,
            'password' => 'SecretPass123!',
            'password_confirmation' => 'SecretPass123!',
        ])->assertRedirect(route('admin.users.index'));

        $editor = User::where('email', 'editor@agungnitya.co.id')->firstOrFail();
        $this->put("/admin/users/{$editor->id}", [
            'name' => 'Editor Senior',
            'email' => 'editor@agungnitya.co.id',
            'role' => 'admin',
            'is_active' => true,
        ])->assertRedirect(route('admin.users.index'));
        $this->assertSame('Editor Senior', $editor->fresh()->name);

        // Self-deactivation and self-deletion must be blocked
        $this->put("/admin/users/{$admin->id}", [
            'name' => $admin->name,
            'email' => $admin->email,
            'role' => 'super_admin',
            'is_active' => false,
        ])->assertSessionHas('error');
        $this->assertTrue($admin->fresh()->is_active);

        $this->delete("/admin/users/{$admin->id}")->assertSessionHas('error');
        $this->assertDatabaseHas('users', ['id' => $admin->id]);

        // Deleting another user succeeds
        $this->delete("/admin/users/{$editor->id}")->assertRedirect(route('admin.users.index'));
        $this->assertDatabaseMissing('users', ['id' => $editor->id]);
    }
}
