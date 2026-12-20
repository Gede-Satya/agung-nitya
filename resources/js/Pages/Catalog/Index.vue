<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { Head, Link, router } from '@inertiajs/vue3';
import { useScrollReveal } from '@/composables/useScrollReveal';
import { createTiltHandlers } from '@/composables/useCardTilt';

interface ProductPreviewItem {
  id: number;
  name: string;
  brand: string | null;
  sku: string | null;
  price: number | string | null;
  tkdn_percent: number | string | null;
  specs: string | null;
  image_url: string | null;
  inaproc_url: string | null;
}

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
  order_num?: number;
  products?: ProductPreviewItem[];
}

const props = defineProps<{
  categories: CategoryCardItem[];
  search: string;
  siteSettings?: Record<string, string>;
}>();

const searchInput = ref(props.search || '');
const activeFilter = ref<'all' | 'with-products' | 'spec-only'>('all');
const sortBy = ref<'order' | 'name' | 'products'>('order');
const mainRef = ref<HTMLElement | null>(null);
const isSearching = ref(false);
const previewCategory = ref<CategoryCardItem | null>(null);
const tilt = createTiltHandlers(3.5);

const companyName = computed(
  () => props.siteSettings?.company_name?.trim() || 'PT Agung Wijaya Nitya',
);

const companyAddress = computed(
  () => props.siteSettings?.company_address?.trim() || 'Kabupaten Badung, Bali',
);

const inaprocUrl = computed(
  () => props.siteSettings?.inaproc_url?.trim() || 'https://katalog.inaproc.id/agung-wijaya-nitya',
);

const allCount = computed(() => props.categories.length);
const withProductsCount = computed(
  () => props.categories.filter((c) => (c.products?.length ?? 0) > 0).length,
);
const specOnlyCount = computed(
  () => props.categories.filter((c) => (c.products?.length ?? 0) === 0).length,
);

const filteredCategories = computed(() => {
  const q = searchInput.value.trim().toLowerCase();

  let list = props.categories.filter((cat) => {
    const prodCount = cat.products?.length ?? 0;
    if (activeFilter.value === 'with-products' && prodCount === 0) return false;
    if (activeFilter.value === 'spec-only' && prodCount > 0) return false;

    if (!q) return true;

    const inCategory =
      cat.title.toLowerCase().includes(q) ||
      cat.short_title.toLowerCase().includes(q) ||
      (cat.subtitle?.toLowerCase().includes(q) ?? false) ||
      (cat.description?.toLowerCase().includes(q) ?? false) ||
      (cat.sub_types_summary?.some((s) => s.toLowerCase().includes(q)) ?? false);

    if (inCategory) return true;

    return (
      cat.products?.some(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          (p.brand?.toLowerCase().includes(q) ?? false) ||
          (p.sku?.toLowerCase().includes(q) ?? false) ||
          (p.specs?.toLowerCase().includes(q) ?? false),
      ) ?? false
    );
  });

  if (sortBy.value === 'name') {
    list = [...list].sort((a, b) => a.short_title.localeCompare(b.short_title, 'id'));
  } else if (sortBy.value === 'products') {
    list = [...list].sort((a, b) => (b.products?.length ?? 0) - (a.products?.length ?? 0));
  }

  return list;
});

useScrollReveal(mainRef, () => filteredCategories.value.map((c) => c.id).join(','));

function formatPrice(val: number | string | null | undefined): string {
  const num = Number(val);
  if (!Number.isFinite(num) || num <= 0) {
    return 'Hubungi Kami';
  }
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(num);
}

function submitSearch() {
  const q = searchInput.value.trim();
  router.get('/katalog', q ? { q } : {}, {
    preserveState: true,
    replace: true,
    onStart: () => {
      isSearching.value = true;
    },
    onFinish: () => {
      isSearching.value = false;
    },
  });
}

function clearSearchInput() {
  searchInput.value = '';
  if (props.search) {
    router.get('/katalog', {}, {
      preserveState: true,
      replace: true,
      onStart: () => {
        isSearching.value = true;
      },
      onFinish: () => {
        isSearching.value = false;
      },
    });
  }
}

function resetAllFilters() {
  activeFilter.value = 'all';
  sortBy.value = 'order';
  clearSearchInput();
}

function openPreview(cat: CategoryCardItem) {
  previewCategory.value = cat;
}

function closePreview() {
  previewCategory.value = null;
}

watch(previewCategory, (val) => {
  if (typeof document === 'undefined') return;
  document.body.style.overflow = val ? 'hidden' : '';
});

function onKeyDown(e: KeyboardEvent) {
  if (e.key === 'Escape' && previewCategory.value) {
    closePreview();
  }
}

onMounted(() => {
  window.addEventListener('keydown', onKeyDown);
});

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeyDown);
  if (typeof document !== 'undefined') {
    document.body.style.overflow = '';
  }
});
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

    <main ref="mainRef" class="page-enter flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-10 sm:py-12 space-y-6">
      <div class="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div class="space-y-2 max-w-2xl">
          <span data-reveal class="inline-block text-xs font-semibold text-[#3f52d6] uppercase tracking-wider">
            ETALASE RESMI INAPROC LKPP
          </span>
          <h1 data-reveal="mask" data-reveal-delay="50" class="text-3xl sm:text-4xl font-semibold tracking-tight text-[#171721]">
            Katalog Barang Inti LKPP
          </h1>
          <p data-reveal data-reveal-delay="95" class="text-sm text-[#4a4a58]">
            Cari, saring, urutkan, atau buka pratinjau cepat tiap kategori sebelum menuju daftar produk dan tautan INAPROC.
          </p>
        </div>

        <a
          data-reveal
          data-reveal-delay="120"
          :href="inaprocUrl"
          target="_blank"
          rel="noopener noreferrer"
          class="inline-flex items-center gap-2 self-start lg:self-auto px-5 py-2.5 rounded-full border border-[#171721]/25 text-xs font-semibold text-[#171721] hover:bg-[#171721] hover:text-white transition-colors"
        >
          <span>Buka Etalase INAPROC Resmi</span>
          <svg aria-hidden="true" class="w-3.5 h-3.5 shrink-0" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M5 11L11 5M6 5h5v5" /></svg>
        </a>
      </div>

      <!-- Search + Sync Bar -->
      <form
        data-reveal
        data-reveal-delay="110"
        @submit.prevent="submitSearch"
        class="bg-white rounded-2xl border border-slate-200 p-3 sm:p-4 flex flex-col sm:flex-row gap-3 transition-shadow duration-200 focus-within:border-[#3f52d6]/50 focus-within:shadow-[0_10px_24px_-18px_rgba(63,82,214,0.45)]"
      >
        <label for="catalog-search" class="sr-only">Cari kategori, produk, merek, atau spesifikasi</label>
        <div class="relative flex-1">
          <input
            id="catalog-search"
            v-model="searchInput"
            type="search"
            placeholder="Ketik untuk menyaring langsung (contoh: Kamera, Server, UPS, ThinkStation)..."
            class="w-full rounded-xl border border-slate-300 pl-4 pr-10 py-2.5 text-sm text-[#171721] focus:border-[#5266eb] focus:ring-1 focus:ring-[#5266eb]"
          />
          <button
            v-if="searchInput"
            type="button"
            aria-label="Hapus kata kunci pencarian"
            @click="clearSearchInput"
            class="absolute right-2 top-1/2 -translate-y-1/2 inline-flex items-center justify-center w-8 h-8 rounded-lg text-slate-400 hover:text-[#171721] hover:bg-slate-100 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#3f52d6]"
          >
            <svg aria-hidden="true" class="w-4 h-4" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"><path d="M4 4l8 8M12 4l-8 8" /></svg>
          </button>
        </div>

        <div class="flex items-center gap-2">
          <button
            type="submit"
            :disabled="isSearching"
            class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#5266eb] hover:bg-[#4256dc] text-white text-xs font-semibold transition-colors disabled:opacity-70 min-h-[44px]"
          >
            <svg
              v-if="isSearching"
              aria-hidden="true"
              class="w-3.5 h-3.5 animate-spin motion-reduce:hidden"
              viewBox="0 0 24 24"
              fill="none"
            >
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="3" />
              <path class="opacity-90" fill="currentColor" d="M4 12a8 8 0 018-8v3a5 5 0 00-5 5H4z" />
            </svg>
            <span>{{ isSearching ? 'Mencari...' : 'Cari Katalog' }}</span>
          </button>
          <button
            v-if="search || searchInput || activeFilter !== 'all' || sortBy !== 'order'"
            type="button"
            :disabled="isSearching"
            @click="resetAllFilters"
            class="px-4 py-2.5 rounded-xl border border-slate-300 text-xs font-semibold text-[#171721] hover:border-[#171721] transition-colors disabled:opacity-60 min-h-[44px]"
          >
            Reset
          </button>
        </div>
      </form>

      <!-- Filter Tabs, Live Count & Sort -->
      <div
        data-reveal
        data-reveal-delay="130"
        class="flex flex-col md:flex-row md:items-center justify-between gap-4 pt-1"
      >
        <div class="flex flex-wrap items-center gap-2" role="tablist" aria-label="Saring kategori">
          <button
            type="button"
            role="tab"
            :aria-selected="activeFilter === 'all'"
            @click="activeFilter = 'all'"
            :class="[
              'inline-flex items-center gap-1.5 min-h-[40px] px-3.5 rounded-full border text-xs font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3f52d6]',
              activeFilter === 'all'
                ? 'bg-[#171721] text-white border-[#171721]'
                : 'bg-white text-[#4a4a58] border-slate-200 hover:border-slate-400 hover:text-[#171721]',
            ]"
          >
            <span>Semua</span>
            <span :class="['text-[11px] tabular-nums', activeFilter === 'all' ? 'text-slate-300' : 'text-slate-400']">{{ allCount }}</span>
          </button>

          <button
            type="button"
            role="tab"
            :aria-selected="activeFilter === 'with-products'"
            @click="activeFilter = 'with-products'"
            :class="[
              'inline-flex items-center gap-1.5 min-h-[40px] px-3.5 rounded-full border text-xs font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3f52d6]',
              activeFilter === 'with-products'
                ? 'bg-[#171721] text-white border-[#171721]'
                : 'bg-white text-[#4a4a58] border-slate-200 hover:border-slate-400 hover:text-[#171721]',
            ]"
          >
            <span>Dengan Daftar Produk</span>
            <span :class="['text-[11px] tabular-nums', activeFilter === 'with-products' ? 'text-slate-300' : 'text-slate-400']">{{ withProductsCount }}</span>
          </button>

          <button
            type="button"
            role="tab"
            :aria-selected="activeFilter === 'spec-only'"
            @click="activeFilter = 'spec-only'"
            :class="[
              'inline-flex items-center gap-1.5 min-h-[40px] px-3.5 rounded-full border text-xs font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3f52d6]',
              activeFilter === 'spec-only'
                ? 'bg-[#171721] text-white border-[#171721]'
                : 'bg-white text-[#4a4a58] border-slate-200 hover:border-slate-400 hover:text-[#171721]',
            ]"
          >
            <span>Cakupan Spesifikasi</span>
            <span :class="['text-[11px] tabular-nums', activeFilter === 'spec-only' ? 'text-slate-300' : 'text-slate-400']">{{ specOnlyCount }}</span>
          </button>
        </div>

        <div class="flex flex-wrap items-center justify-between md:justify-end gap-3 text-xs">
          <span aria-live="polite" class="text-[#4a4a58] font-medium tabular-nums">
            Menampilkan {{ filteredCategories.length }} dari {{ props.categories.length }} kategori
          </span>

          <div class="flex items-center gap-2">
            <label for="catalog-sort" class="sr-only">Urutkan kategori</label>
            <select
              id="catalog-sort"
              v-model="sortBy"
              class="rounded-xl border border-slate-200 bg-white pl-3 pr-8 py-2 text-xs font-semibold text-[#171721] focus:border-[#5266eb] focus:ring-1 focus:ring-[#5266eb] min-h-[40px]"
            >
              <option value="order">Urutan Resmi LKPP</option>
              <option value="name">Nama A sampai Z</option>
              <option value="products">Produk Terbanyak</option>
            </select>
          </div>
        </div>
      </div>

      <!-- Empty State -->
      <div
        v-if="filteredCategories.length === 0"
        data-reveal="scale"
        class="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-4"
      >
        <h2 class="text-base font-semibold text-[#171721]">
          Tidak ada kategori atau produk yang cocok dengan filter saat ini
        </h2>
        <p class="text-sm text-[#4a4a58]">
          Coba kata kunci lain atau kembalikan semua filter untuk menampilkan seluruh kategori katalog.
        </p>
        <button
          type="button"
          @click="resetAllFilters"
          class="px-5 py-2.5 rounded-full bg-[#171721] text-white text-xs font-semibold hover:bg-slate-800 transition-colors min-h-[44px]"
        >
          Reset Filter &amp; Pencarian
        </button>
      </div>

      <!-- Category Cards Grid -->
      <TransitionGroup
        v-else
        tag="div"
        name="grid-flow"
        :class="[
          'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 transition-opacity duration-150',
          isSearching ? 'opacity-60 pointer-events-none' : 'opacity-100',
        ]"
      >
        <article
          v-for="(cat, idx) in filteredCategories"
          :key="cat.id"
          data-reveal="scale"
          :data-reveal-delay="(idx % 4) * 55"
          class="tilt-surface group bg-white rounded-2xl border border-slate-200 overflow-hidden hover:border-[#3f52d6] hover:shadow-[0_14px_30px_-18px_rgba(23,23,33,0.18)] flex flex-col justify-between"
          @pointermove="tilt.onPointerMove"
          @pointerleave="tilt.onPointerLeave"
        >
          <Link :href="`/katalog/${cat.slug}`" class="block flex-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#3f52d6]">
            <div class="px-4 py-3 border-b border-slate-100 bg-slate-50/70 flex items-center justify-between">
              <span class="px-2 py-0.5 rounded bg-blue-50 text-[#3f52d6] font-mono font-bold text-xs transition-colors duration-200 group-hover:bg-[#3f52d6] group-hover:text-white">
                {{ cat.order_label }}
              </span>
              <span class="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                {{
                  cat.products && cat.products.length > 0
                    ? `${cat.products.length} Produk`
                    : `${(cat.sub_types_summary || []).length} Jenis`
                }}
              </span>
            </div>

            <div class="h-44 bg-gradient-to-b from-slate-50 to-white p-4 flex items-center justify-center border-b border-slate-100">
              <img
                v-if="cat.cover_image"
                :src="cat.cover_image"
                :alt="cat.short_title"
                class="max-h-36 w-auto object-contain transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-0.5 group-hover:scale-105 motion-reduce:transform-none"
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
          </Link>

          <div class="relative z-10 px-4 py-2.5 border-t border-slate-100 bg-white flex items-center justify-between gap-2 text-xs">
            <button
              type="button"
              @click="openPreview(cat)"
              class="inline-flex items-center gap-1.5 min-h-[36px] px-2.5 -ml-2 rounded-lg text-[#4a4a58] hover:text-[#171721] hover:bg-slate-100 font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#3f52d6]"
            >
              <svg aria-hidden="true" class="w-3.5 h-3.5" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
                <path d="M1.5 8s2.5-4.5 6.5-4.5S14.5 8 14.5 8s-2.5 4.5-6.5 4.5S1.5 8 1.5 8z" />
                <circle cx="8" cy="8" r="2" />
              </svg>
              <span>Pratinjau</span>
            </button>

            <Link
              :href="`/katalog/${cat.slug}`"
              class="inline-flex items-center gap-1 min-h-[36px] px-1 font-semibold text-[#3f52d6] group-hover:translate-x-0.5 transition-transform duration-200 motion-reduce:transform-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#3f52d6] rounded"
            >
              <span>Buka</span>
              <span aria-hidden="true">&rarr;</span>
            </Link>
          </div>
        </article>
      </TransitionGroup>
    </main>

    <!-- Accessible Quick-Preview Slide-Over Drawer -->
    <Teleport to="body">
      <Transition name="backdrop-fade">
        <div
          v-if="previewCategory"
          class="fixed inset-0 z-50 bg-[#171721]/50 backdrop-blur-[2px]"
          aria-hidden="true"
          @click="closePreview"
        />
      </Transition>

      <Transition name="drawer-slide">
        <aside
          v-if="previewCategory"
          role="dialog"
          aria-modal="true"
          :aria-label="`Pratinjau kategori ${previewCategory.title}`"
          class="fixed top-0 right-0 bottom-0 z-50 w-full max-w-lg bg-white shadow-2xl flex flex-col border-l border-slate-200"
        >
          <div class="px-6 py-4 border-b border-slate-200 flex items-start justify-between gap-4">
            <div class="space-y-1 min-w-0">
              <span class="inline-block px-2 py-0.5 rounded bg-blue-50 text-[#3f52d6] font-mono font-bold text-xs">
                {{ previewCategory.order_label }}
              </span>
              <h2 class="text-lg font-semibold text-[#171721] leading-snug">
                {{ previewCategory.title }}
              </h2>
            </div>

            <button
              type="button"
              aria-label="Tutup pratinjau"
              @click="closePreview"
              class="inline-flex items-center justify-center w-10 h-10 shrink-0 rounded-full border border-slate-200 text-[#4a4a58] hover:text-[#171721] hover:border-slate-400 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#3f52d6]"
            >
              <svg aria-hidden="true" class="w-4 h-4" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"><path d="M4 4l8 8M12 4l-8 8" /></svg>
            </button>
          </div>

          <div class="flex-1 overflow-y-auto px-6 py-5 space-y-6">
            <div
              v-if="previewCategory.cover_image"
              class="rounded-2xl bg-[#f5f5f7] p-6 flex items-center justify-center h-52"
            >
              <img
                :src="previewCategory.cover_image"
                :alt="previewCategory.short_title"
                class="max-h-40 w-auto object-contain mix-blend-multiply"
              />
            </div>

            <p v-if="previewCategory.description || previewCategory.subtitle" class="text-sm text-[#4a4a58] leading-relaxed">
              {{ previewCategory.description || previewCategory.subtitle }}
            </p>

            <div v-if="previewCategory.sub_types_summary?.length" class="space-y-2.5">
              <div class="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Cakupan Jenis Barang
              </div>
              <div class="flex flex-wrap gap-2">
                <span
                  v-for="(sub, idx) in previewCategory.sub_types_summary"
                  :key="idx"
                  class="px-3 py-1 rounded-full bg-slate-100 text-xs font-medium text-[#171721]"
                >
                  {{ sub }}
                </span>
              </div>
            </div>

            <div class="space-y-3">
              <div class="flex items-center justify-between">
                <div class="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Produk Terdaftar
                </div>
                <span class="text-xs font-semibold text-[#3f52d6] tabular-nums">
                  {{ previewCategory.products?.length ?? 0 }} item
                </span>
              </div>

              <div v-if="previewCategory.products && previewCategory.products.length > 0" class="space-y-3">
                <div
                  v-for="prod in previewCategory.products"
                  :key="prod.id"
                  class="rounded-2xl border border-slate-200 p-4 space-y-3 hover:border-slate-300 transition-colors"
                >
                  <div class="flex items-start gap-3">
                    <div class="w-16 h-16 rounded-xl bg-[#f5f5f7] p-2 shrink-0 flex items-center justify-center">
                      <img
                        v-if="prod.image_url || previewCategory.cover_image"
                        :src="prod.image_url || previewCategory.cover_image || ''"
                        :alt="prod.name"
                        class="max-h-full w-auto object-contain mix-blend-multiply"
                      />
                    </div>
                    <div class="min-w-0 flex-1 space-y-1">
                      <div v-if="prod.brand" class="text-[11px] font-semibold uppercase tracking-wider text-[#3f52d6]">
                        {{ prod.brand }}
                      </div>
                      <h3 class="text-sm font-semibold text-[#171721] leading-snug">
                        {{ prod.name }}
                      </h3>
                      <div class="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                        <span class="font-mono font-semibold text-[#171721] tabular-nums">
                          {{ formatPrice(prod.price) }}
                        </span>
                        <span v-if="prod.tkdn_percent" class="text-[#4a4a58] tabular-nums">
                          TKDN {{ Number(prod.tkdn_percent) }}%
                        </span>
                      </div>
                    </div>
                  </div>

                  <div class="flex flex-wrap items-center gap-2 pt-1">
                    <a
                      :href="prod.inaproc_url || inaprocUrl"
                      target="_blank"
                      rel="noopener noreferrer"
                      class="inline-flex items-center justify-center min-h-[36px] px-3.5 rounded-full bg-[#3f52d6] hover:bg-[#3244be] text-white text-xs font-semibold transition-colors"
                    >
                      Lihat di INAPROC
                    </a>
                    <a
                      :href="`/?produk=${encodeURIComponent(prod.name)}#kontak`"
                      class="inline-flex items-center justify-center min-h-[36px] px-3.5 rounded-full border border-slate-200 hover:border-[#171721] text-xs font-semibold text-[#171721] transition-colors"
                    >
                      Minta Penawaran
                    </a>
                  </div>
                </div>
              </div>

              <div v-else class="rounded-2xl bg-slate-50 border border-slate-200 p-4 text-xs text-[#4a4a58] leading-relaxed">
                Daftar item rinci kategori ini sedang diperbarui. Silakan cek penayangan aktif di etalase INAPROC atau kirimkan kebutuhan spesifikasi instansi Anda.
              </div>
            </div>
          </div>

          <div class="px-6 py-4 border-t border-slate-200 bg-slate-50/70 flex flex-wrap items-center gap-3">
            <Link
              :href="`/katalog/${previewCategory.slug}`"
              class="flex-1 inline-flex items-center justify-center min-h-[44px] px-5 rounded-full bg-[#171721] hover:bg-slate-800 text-white text-xs font-semibold transition-colors"
            >
              Buka Halaman Kategori Penuh
            </Link>
            <button
              type="button"
              @click="closePreview"
              class="inline-flex items-center justify-center min-h-[44px] px-4 rounded-full border border-slate-300 text-xs font-semibold text-[#171721] hover:border-[#171721] transition-colors"
            >
              Tutup
            </button>
          </div>
        </aside>
      </Transition>
    </Teleport>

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
