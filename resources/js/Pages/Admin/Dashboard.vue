<script setup lang="ts">
import { Head, Link } from '@inertiajs/vue3';
import AdminLayout from '@/Layouts/AdminLayout.vue';

interface StatProps {
  totalCategories: number;
  activeCategories: number;
  totalProducts: number;
  activeProducts: number;
  totalPosts: number;
  publishedPosts: number;
  totalMedia: number;
  totalUsers: number;
  totalInquiries: number;
  newInquiries: number;
}

interface InquiryItem {
  id: number;
  name: string;
  agency_name: string | null;
  email: string;
  message: string;
  status: string;
  created_at: string;
}

interface ProductItem {
  id: number;
  name: string;
  brand: string | null;
  category?: {
    short_title: string;
  } | null;
}

interface PostItem {
  id: number;
  title: string;
  category: string;
  status: string;
  author?: {
    name: string;
  } | null;
}

defineProps<{
  stats: StatProps;
  recentInquiries: InquiryItem[];
  recentProducts: ProductItem[];
  recentPosts: PostItem[];
}>();
</script>

<template>
  <AdminLayout>
    <Head title="Dashboard Admin CMS" />

    <template #header>
      Ikhtisar CMS &amp; Katalog
    </template>

    <div class="space-y-6 max-w-7xl mx-auto">
      <!-- Operational Action Header -->
      <div class="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <span class="text-xs font-semibold uppercase tracking-wider text-[#3f52d6]">
            PT Agung Wijaya Nitya · Panel Pengelolaan
          </span>
          <h2 class="text-xl font-semibold tracking-tight text-[#171721] mt-1">
            Ringkasan Katalog, Konten &amp; Permintaan Pengadaan
          </h2>
          <p class="text-xs text-[#4a4a58] mt-1 max-w-2xl">
            Setiap perubahan pada kategori, produk, artikel, maupun pengaturan teks langsung tersinkron ke situs publik.
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-2.5">
          <Link
            :href="route('admin.products.create')"
            class="px-4 py-2 rounded-xl bg-[#3f52d6] hover:bg-[#3244be] text-white text-xs font-semibold transition-colors"
          >
            + Tambah Produk
          </Link>
          <Link
            :href="route('admin.posts.create')"
            class="px-4 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-[#171721] text-xs font-semibold transition-colors"
          >
            + Tulis Artikel
          </Link>
          <Link
            :href="route('admin.settings.index')"
            class="px-4 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-[#171721] text-xs font-semibold transition-colors"
          >
            Pengaturan Situs
          </Link>
        </div>
      </div>

      <!-- Statistics Grid (Real Database Counts) -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div class="p-5 bg-white rounded-xl border border-slate-200 flex flex-col justify-between">
          <div>
            <div class="text-xs font-medium text-slate-500">Kategori Katalog</div>
            <div class="text-2xl font-semibold text-[#171721] mt-1">{{ stats.totalCategories }}</div>
            <div class="text-xs text-slate-500 mt-0.5">{{ stats.activeCategories }} tampil aktif</div>
          </div>
          <Link :href="route('admin.categories.index')" class="text-xs font-semibold text-[#3f52d6] hover:underline mt-3 inline-block">
            Kelola kategori &rarr;
          </Link>
        </div>

        <div class="p-5 bg-white rounded-xl border border-slate-200 flex flex-col justify-between">
          <div>
            <div class="text-xs font-medium text-slate-500">Daftar Barang &amp; Tipe</div>
            <div class="text-2xl font-semibold text-[#171721] mt-1">{{ stats.totalProducts }}</div>
            <div class="text-xs text-slate-500 mt-0.5">{{ stats.activeProducts }} produk aktif</div>
          </div>
          <Link :href="route('admin.products.index')" class="text-xs font-semibold text-[#3f52d6] hover:underline mt-3 inline-block">
            Kelola produk &rarr;
          </Link>
        </div>

        <div class="p-5 bg-white rounded-xl border border-slate-200 flex flex-col justify-between">
          <div>
            <div class="text-xs font-medium text-slate-500">Artikel &amp; Media</div>
            <div class="text-2xl font-semibold text-[#171721] mt-1">{{ stats.totalPosts }} Artikel</div>
            <div class="text-xs text-slate-500 mt-0.5">{{ stats.publishedPosts }} terbit · {{ stats.totalMedia }} file media</div>
          </div>
          <Link :href="route('admin.posts.index')" class="text-xs font-semibold text-[#3f52d6] hover:underline mt-3 inline-block">
            Kelola konten CMS &rarr;
          </Link>
        </div>

        <div class="p-5 bg-white rounded-xl border border-slate-200 flex flex-col justify-between">
          <div>
            <div class="text-xs font-medium text-slate-500">Permintaan Masuk</div>
            <div class="text-2xl font-semibold mt-1" :class="stats.newInquiries > 0 ? 'text-rose-600' : 'text-[#171721]'">
              {{ stats.newInquiries }} Baru
            </div>
            <div class="text-xs text-slate-500 mt-0.5">Total {{ stats.totalInquiries }} pesan · {{ stats.totalUsers }} admin</div>
          </div>
          <Link :href="route('admin.inquiries.index', { status: 'new' })" class="text-xs font-semibold text-[#3f52d6] hover:underline mt-3 inline-block">
            Buka kotak masuk &rarr;
          </Link>
        </div>
      </div>

      <!-- Recent Activity Grid -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <!-- Inquiries Queue -->
        <div class="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div class="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
            <h3 class="font-semibold text-[#171721] text-sm">Permintaan Terbaru</h3>
            <Link :href="route('admin.inquiries.index')" class="text-xs text-[#3f52d6] hover:underline">Semua</Link>
          </div>
          <div class="divide-y divide-slate-100">
            <div v-if="recentInquiries.length === 0" class="p-6 text-center text-xs text-slate-500">
              Belum ada permintaan pengadaan masuk melalui formulir kontak publik.
            </div>
            <div v-for="inq in recentInquiries" :key="inq.id" class="p-4 hover:bg-slate-50 transition-colors">
              <div class="flex items-start justify-between gap-2">
                <div class="min-w-0">
                  <div class="font-semibold text-[#171721] text-sm truncate">{{ inq.name }}</div>
                  <div class="text-xs text-slate-500 truncate">{{ inq.agency_name || inq.email }}</div>
                </div>
                <span
                  :class="[
                    'text-[11px] font-semibold px-2 py-0.5 rounded-full shrink-0',
                    inq.status === 'new' ? 'bg-rose-100 text-rose-700' : 'bg-slate-100 text-slate-600'
                  ]"
                >
                  {{ inq.status === 'new' ? 'Baru' : 'Ditangani' }}
                </span>
              </div>
              <p class="text-xs text-slate-600 mt-1.5 line-clamp-2">{{ inq.message }}</p>
            </div>
          </div>
        </div>

        <!-- Recent Products -->
        <div class="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div class="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
            <h3 class="font-semibold text-[#171721] text-sm">Produk Terbaru</h3>
            <Link :href="route('admin.products.create')" class="text-xs font-semibold text-[#3f52d6] hover:underline">+ Tambah</Link>
          </div>
          <div class="divide-y divide-slate-100">
            <div v-if="recentProducts.length === 0" class="p-6 text-center text-xs text-slate-500">
              Belum ada produk terdaftar. Klik "+ Tambah" untuk mengisi katalog.
            </div>
            <div v-for="prod in recentProducts" :key="prod.id" class="p-4 hover:bg-slate-50 transition-colors flex items-center justify-between gap-3">
              <div class="min-w-0">
                <div class="font-semibold text-[#171721] text-sm truncate">{{ prod.name }}</div>
                <div class="text-xs text-slate-500 mt-0.5 truncate">
                  {{ prod.category?.short_title || 'Tanpa Kategori' }}
                  <span v-if="prod.brand"> · {{ prod.brand }}</span>
                </div>
              </div>
              <Link :href="route('admin.products.edit', prod.id)" class="text-xs font-medium text-[#3f52d6] hover:underline shrink-0">
                Edit
              </Link>
            </div>
          </div>
        </div>

        <!-- Recent Posts -->
        <div class="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div class="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
            <h3 class="font-semibold text-[#171721] text-sm">Artikel Terbaru</h3>
            <Link :href="route('admin.posts.create')" class="text-xs font-semibold text-[#3f52d6] hover:underline">+ Tulis</Link>
          </div>
          <div class="divide-y divide-slate-100">
            <div v-if="recentPosts.length === 0" class="p-6 text-center text-xs text-slate-500">
              Belum ada artikel. Klik "+ Tulis" untuk menerbitkan berita atau panduan pengadaan.
            </div>
            <div v-for="post in recentPosts" :key="post.id" class="p-4 hover:bg-slate-50 transition-colors flex items-center justify-between gap-3">
              <div class="min-w-0">
                <div class="font-semibold text-[#171721] text-sm truncate">{{ post.title }}</div>
                <div class="text-xs text-slate-500 mt-0.5 flex items-center gap-2">
                  <span>{{ post.category }}</span>
                  <span
                    :class="[
                      'px-1.5 py-0.5 rounded text-[10px] font-semibold uppercase',
                      post.status === 'published' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                    ]"
                  >
                    {{ post.status === 'published' ? 'Terbit' : 'Draf' }}
                  </span>
                </div>
              </div>
              <Link :href="route('admin.posts.edit', post.id)" class="text-xs font-medium text-[#3f52d6] hover:underline shrink-0">
                Edit
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  </AdminLayout>
</template>
