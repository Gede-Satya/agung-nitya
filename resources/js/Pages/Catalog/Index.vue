<script setup lang="ts">
import { computed, ref } from 'vue';
import { Head, Link, router } from '@inertiajs/vue3';

interface CategoryCardItem {
  id: number;
  slug: string;
  order_label: string;
  short_title: string;
  title: string;
  subtitle: string | null;
  description: string | null;
  cover_image: string | null;
  sub_types_summary: string[] | null;
  products?: { id: number }[];
}

const props = defineProps<{
  categories: CategoryCardItem[];
  search: string;
  siteSettings?: Record<string, string>;
}>();

const searchInput = ref(props.search || '');

const companyName = computed(
  () => props.siteSettings?.company_name?.trim() || 'PT Agung Wijaya Nitya'
);

const companyAddress = computed(
  () => props.siteSettings?.company_address?.trim() || 'Kabupaten Badung, Bali'
);

const inaprocUrl = computed(
  () => props.siteSettings?.inaproc_url?.trim() || 'https://katalog.inaproc.id/agung-wijaya-nitya'
);

function submitSearch() {
  const q = searchInput.value.trim();
  router.get('/katalog', q ? { q } : {}, {
    preserveState: true,
    replace: true,
  });
}

function resetSearch() {
  searchInput.value = '';
  router.get('/katalog', {}, {
    preserveState: true,
    replace: true,
  });
}
</script>

<template>
  <div class="min-h-screen bg-[#f4f4f6] text-[#171721] flex flex-col font-sans antialiased selection:bg-[#5266eb] selection:text-white">
    <Head :title="`Katalog Barang Inti LKPP - ${companyName}`" />

    <header class="bg-[#171721] text-white border-b border-white/10">
      <div class="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link href="/" class="flex items-center gap-2.5 min-w-0">
          <img src="/images/logo-awn-transparent.png" alt="Logo PT Agung Wijaya Nitya" class="w-8 h-8 object-contain shrink-0" />
          <span class="font-semibold text-sm truncate">{{ companyName }}</span>
        </Link>

        <nav class="flex items-center gap-4 sm:gap-6 text-xs font-medium" aria-label="Navigasi Katalog">
          <Link href="/" class="text-slate-300 hover:text-white transition-colors">Beranda</Link>
          <Link href="/katalog" class="text-white font-semibold underline underline-offset-8 decoration-2 decoration-[#8192ff]" aria-current="page">Katalog</Link>
          <Link href="/artikel" class="text-slate-300 hover:text-white transition-colors hidden sm:inline">Artikel</Link>
          <a href="/#kontak" class="px-4 py-1.5 rounded-full bg-[#5266eb] hover:bg-[#4256dc] text-white font-semibold transition-colors whitespace-nowrap">
            Minta Penawaran
          </a>
        </nav>
      </div>
    </header>

    <main class="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-10 sm:py-12 space-y-8">
      <div class="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div class="space-y-2 max-w-2xl">
          <span class="text-xs font-semibold text-[#3f52d6] uppercase tracking-wider">
            ETALASE RESMI INAPROC LKPP
          </span>
          <h1 class="text-3xl sm:text-4xl font-semibold tracking-tight text-[#171721]">
            Katalog Barang Inti LKPP
          </h1>
          <p class="text-sm text-[#4a4a58]">
            Pilih kategori untuk melihat daftar produk terdaftar, spesifikasi teknis, nilai TKDN, dan tautan pengadaan INAPROC.
          </p>
        </div>

        <a
          :href="inaprocUrl"
          target="_blank"
          rel="noopener noreferrer"
          class="inline-flex items-center gap-2 self-start lg:self-auto px-5 py-2.5 rounded-full border border-[#171721]/25 text-xs font-semibold text-[#171721] hover:bg-[#171721] hover:text-white transition-colors"
        >
          <span>Buka Etalase INAPROC Resmi</span>
          <svg aria-hidden="true" class="w-3.5 h-3.5 shrink-0" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M5 11L11 5M6 5h5v5" /></svg>
        </a>
      </div>

      <form @submit.prevent="submitSearch" class="bg-white rounded-2xl border border-slate-200 p-3 sm:p-4 flex flex-col sm:flex-row gap-3">
        <label for="catalog-search" class="sr-only">Cari kategori, produk, merek, atau spesifikasi</label>
        <input
          id="catalog-search"
          v-model="searchInput"
          type="search"
          placeholder="Cari kategori atau nama produk (contoh: Kamera, Server, UPS, ThinkStation)..."
          class="flex-1 rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-[#171721] focus:border-[#5266eb] focus:ring-1 focus:ring-[#5266eb]"
        />
        <div class="flex items-center gap-2">
          <button
            type="submit"
            class="px-5 py-2.5 rounded-xl bg-[#5266eb] hover:bg-[#4256dc] text-white text-xs font-semibold transition-colors"
          >
            Cari Katalog
          </button>
          <button
            v-if="search"
            type="button"
            @click="resetSearch"
            class="px-4 py-2.5 rounded-xl border border-slate-300 text-xs font-semibold text-[#171721] hover:border-[#171721] transition-colors"
          >
            Reset
          </button>
        </div>
      </form>

      <div
        v-if="categories.length === 0"
        class="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-4"
      >
        <h2 class="text-base font-semibold text-[#171721]">
          Tidak ada kategori atau produk yang cocok dengan "{{ search }}"
        </h2>
        <p class="text-sm text-[#4a4a58]">
          Coba kata kunci lain atau tampilkan kembali seluruh kategori katalog yang tersedia.
        </p>
        <button
          type="button"
          @click="resetSearch"
          class="px-5 py-2.5 rounded-full bg-[#171721] text-white text-xs font-semibold hover:bg-slate-800 transition-colors"
        >
          Reset Pencarian
        </button>
      </div>

      <div v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        <Link
          v-for="cat in categories"
          :key="cat.id"
          :href="`/katalog/${cat.slug}`"
          class="group bg-white rounded-2xl border border-slate-200 overflow-hidden hover:border-[#3f52d6] transition-colors flex flex-col justify-between"
        >
          <div>
            <div class="px-4 py-3 border-b border-slate-100 bg-slate-50/70 flex items-center justify-between">
              <span class="px-2 py-0.5 rounded bg-blue-50 text-[#3f52d6] font-mono font-bold text-xs">
                {{ cat.order_label }}
              </span>
              <span class="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                LKPP INAPROC
              </span>
            </div>

            <div class="h-44 bg-gradient-to-b from-slate-50 to-white p-4 flex items-center justify-center border-b border-slate-100">
              <img
                v-if="cat.cover_image"
                :src="cat.cover_image"
                :alt="cat.short_title"
                class="max-h-36 w-auto object-contain transition-transform duration-300 group-hover:scale-105"
                loading="lazy"
              />
            </div>

            <div class="p-4 space-y-1.5">
              <div class="text-[11px] font-bold text-[#3f52d6] uppercase tracking-wider">
                {{ cat.short_title }}
              </div>
              <h2 class="text-sm font-semibold text-[#171721] leading-snug group-hover:text-[#3f52d6] transition-colors">
                {{ cat.title }}
              </h2>
              <p v-if="cat.subtitle || cat.description" class="text-xs text-[#4a4a58] line-clamp-2">
                {{ cat.subtitle || cat.description }}
              </p>
            </div>
          </div>

          <div class="px-4 py-3 border-t border-slate-100 flex items-center justify-between text-xs">
            <span class="text-slate-500 font-medium">
              {{
                cat.products && cat.products.length > 0
                  ? `${cat.products.length} Produk Terdaftar`
                  : `${(cat.sub_types_summary || []).length} Jenis Spesifikasi`
              }}
            </span>
            <span class="font-semibold text-[#3f52d6] group-hover:translate-x-0.5 transition-transform">
              Lihat Produk &rarr;
            </span>
          </div>
        </Link>
      </div>
    </main>

    <footer class="bg-[#171721] text-[#c3c3cc] py-8 text-xs border-t border-white/10">
      <div class="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <span>{{ companyName }} · {{ companyAddress }}</span>
        <div class="flex items-center gap-4">
          <Link href="/" class="text-slate-400 hover:text-white transition-colors">Halaman Utama</Link>
          <Link href="/artikel" class="text-slate-400 hover:text-white transition-colors">Artikel</Link>
        </div>
      </div>
    </footer>
  </div>
</template>
