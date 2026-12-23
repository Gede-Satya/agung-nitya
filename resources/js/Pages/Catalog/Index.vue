<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { Head, Link, router } from '@inertiajs/vue3';
import { useScrollReveal } from '@/composables/useScrollReveal';
import Slider3D, { type CategoryItem } from '@/Components/Slider3D.vue';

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

interface CategoryCardItem extends CategoryItem {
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
const sliderRef = ref<InstanceType<typeof Slider3D> | null>(null);
const activeCategoryIdx = ref(0);
const isSearching = ref(false);
const previewCategory = ref<CategoryCardItem | null>(null);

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

const activeCategory = computed<CategoryCardItem | null>(
  () => filteredCategories.value[activeCategoryIdx.value] ?? filteredCategories.value[0] ?? null,
);

watch(
  () => filteredCategories.value.map((c) => c.id).join(','),
  () => {
    activeCategoryIdx.value = 0;
  },
);

function handleActiveChange(_category: CategoryItem, idx: number) {
  activeCategoryIdx.value = idx;
}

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
  <div
    class="min-h-screen bg-[#0B1220] text-[#F1F5F9] flex flex-col font-sans antialiased selection:bg-[#3B82F6] selection:text-white"
    style="
      --landing-katalog-bg: #0B1220;
      --landing-katalog-text: #F1F5F9;
      --landing-katalog-text-muted: rgba(241, 245, 249, 0.62);
      --landing-card-border-on-dark: rgba(241, 245, 249, 0.16);
      --landing-card-scrim: linear-gradient(to top, rgba(11, 18, 32, 0.94) 0%, rgba(11, 18, 32, 0.74) 48%, rgba(11, 18, 32, 0) 100%);
    "
  >
    <Head :title="`Katalog Barang Inti LKPP - ${companyName}`" />

    <header class="bg-[#0B1220]/95 backdrop-blur-sm text-white border-b border-white/10 sticky top-0 z-30">
      <div class="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link href="/" class="flex items-center gap-2.5 min-w-0">
          <span class="w-8 h-8 rounded-full bg-white p-1 inline-flex items-center justify-center shrink-0">
            <img src="/images/logo-agung-wijaya-nitya.png" alt="Logo PT Agung Wijaya Nitya" class="w-full h-full object-contain" />
          </span>
          <span class="font-semibold text-sm truncate text-[#F1F5F9]">{{ companyName }}</span>
        </Link>

        <nav class="flex items-center gap-4 sm:gap-6 text-xs font-medium" aria-label="Navigasi Katalog">
          <Link href="/" class="text-slate-300 hover:text-white transition-colors">Beranda</Link>
          <Link href="/#process" class="text-slate-300 hover:text-white transition-colors hidden md:inline">Proses</Link>
          <Link href="/#proof" class="text-slate-300 hover:text-white transition-colors hidden md:inline">Layanan</Link>
          <Link href="/katalog" class="text-white font-semibold underline underline-offset-8 decoration-2 decoration-[#3B82F6]" aria-current="page">Katalog</Link>
          <Link href="/artikel" class="text-slate-300 hover:text-white transition-colors hidden sm:inline">Artikel</Link>
          <Link href="/#band" class="px-4 py-2 rounded-full bg-[#F1F5F9] hover:bg-white text-[#0F172A] font-semibold transition-colors whitespace-nowrap">
            Minta Penawaran
          </Link>
        </nav>
      </div>
    </header>

    <main ref="mainRef" class="page-enter flex-1 w-full py-10 sm:py-12 space-y-6">
      <div class="max-w-6xl mx-auto px-4 sm:px-6 space-y-6">
        <div class="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div class="space-y-2 max-w-2xl">
            <span data-reveal class="inline-block text-xs font-semibold text-[#60A5FA] uppercase tracking-wider">
              ETALASE RESMI INAPROC LKPP
            </span>
            <h1 data-reveal="mask" data-reveal-delay="50" class="text-3xl sm:text-4xl font-semibold tracking-tight text-[#F1F5F9]">
              Katalog Barang Inti LKPP
            </h1>
            <p data-reveal data-reveal-delay="95" class="text-sm text-[#94A3B8]">
              Putar slider atau saring kategori di bawah ini, lalu buka pratinjau cepat atau halaman produk beserta tautan INAPROC resmi.
            </p>
          </div>

          <a
            data-reveal
            data-reveal-delay="120"
            :href="inaprocUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="inline-flex items-center gap-2 self-start lg:self-auto px-5 py-2.5 rounded-full border border-white/25 text-xs font-semibold text-[#F1F5F9] hover:bg-[#F1F5F9] hover:text-[#0F172A] transition-colors min-h-[44px]"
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
          class="bg-[#0F1A2E] rounded-2xl border border-white/15 p-3 sm:p-4 flex flex-col sm:flex-row gap-3 transition-colors duration-200 focus-within:border-[#3B82F6]"
        >
          <label for="catalog-search" class="sr-only">Cari kategori, produk, merek, atau spesifikasi</label>
          <div class="relative flex-1">
            <input
              id="catalog-search"
              v-model="searchInput"
              type="search"
              placeholder="Ketik untuk menyaring langsung (contoh: Kamera, Server, UPS, ThinkStation)..."
              class="w-full rounded-xl border border-white/15 bg-[#0B1220] pl-4 pr-10 py-2.5 text-sm text-[#F1F5F9] placeholder:text-slate-400 focus:border-[#3B82F6] focus:ring-1 focus:ring-[#3B82F6]"
            />
            <button
              v-if="searchInput"
              type="button"
              aria-label="Hapus kata kunci pencarian"
              @click="clearSearchInput"
              class="absolute right-2 top-1/2 -translate-y-1/2 inline-flex items-center justify-center w-8 h-8 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#3B82F6]"
            >
              <svg aria-hidden="true" class="w-4 h-4" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"><path d="M4 4l8 8M12 4l-8 8" /></svg>
            </button>
          </div>

          <div class="flex items-center gap-2">
            <button
              type="submit"
              :disabled="isSearching"
              class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#3B82F6] hover:bg-[#2563EB] text-white text-xs font-semibold transition-colors disabled:opacity-70 min-h-[44px]"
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
              class="px-4 py-2.5 rounded-xl border border-white/20 text-xs font-semibold text-[#F1F5F9] hover:border-white/50 transition-colors disabled:opacity-60 min-h-[44px]"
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
                'inline-flex items-center gap-1.5 min-h-[40px] px-3.5 rounded-full border text-xs font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3B82F6]',
                activeFilter === 'all'
                  ? 'bg-[#F1F5F9] text-[#0F172A] border-[#F1F5F9]'
                  : 'bg-[#0F1A2E] text-slate-300 border-white/15 hover:border-white/40 hover:text-white',
              ]"
            >
              <span>Semua</span>
              <span :class="['text-[11px] tabular-nums', activeFilter === 'all' ? 'text-slate-600' : 'text-slate-400']">{{ allCount }}</span>
            </button>

            <button
              type="button"
              role="tab"
              :aria-selected="activeFilter === 'with-products'"
              @click="activeFilter = 'with-products'"
              :class="[
                'inline-flex items-center gap-1.5 min-h-[40px] px-3.5 rounded-full border text-xs font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3B82F6]',
                activeFilter === 'with-products'
                  ? 'bg-[#F1F5F9] text-[#0F172A] border-[#F1F5F9]'
                  : 'bg-[#0F1A2E] text-slate-300 border-white/15 hover:border-white/40 hover:text-white',
              ]"
            >
              <span>Dengan Daftar Produk</span>
              <span :class="['text-[11px] tabular-nums', activeFilter === 'with-products' ? 'text-slate-600' : 'text-slate-400']">{{ withProductsCount }}</span>
            </button>

            <button
              type="button"
              role="tab"
              :aria-selected="activeFilter === 'spec-only'"
              @click="activeFilter = 'spec-only'"
              :class="[
                'inline-flex items-center gap-1.5 min-h-[40px] px-3.5 rounded-full border text-xs font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3B82F6]',
                activeFilter === 'spec-only'
                  ? 'bg-[#F1F5F9] text-[#0F172A] border-[#F1F5F9]'
                  : 'bg-[#0F1A2E] text-slate-300 border-white/15 hover:border-white/40 hover:text-white',
              ]"
            >
              <span>Cakupan Spesifikasi</span>
              <span :class="['text-[11px] tabular-nums', activeFilter === 'spec-only' ? 'text-slate-600' : 'text-slate-400']">{{ specOnlyCount }}</span>
            </button>
          </div>

          <div class="flex flex-wrap items-center justify-between md:justify-end gap-3 text-xs">
            <span aria-live="polite" class="text-[#94A3B8] font-medium tabular-nums">
              Menampilkan {{ filteredCategories.length }} dari {{ props.categories.length }} kategori
            </span>

            <div class="flex items-center gap-2">
              <label for="catalog-sort" class="sr-only">Urutkan kategori</label>
              <select
                id="catalog-sort"
                v-model="sortBy"
                class="rounded-xl border border-white/15 bg-[#0F1A2E] pl-3 pr-8 py-2 text-xs font-semibold text-[#F1F5F9] focus:border-[#3B82F6] focus:ring-1 focus:ring-[#3B82F6] min-h-[40px]"
              >
                <option value="order">Urutan Resmi LKPP</option>
                <option value="name">Nama A sampai Z</option>
                <option value="products">Produk Terbanyak</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      <!-- Empty State -->
      <div
        v-if="filteredCategories.length === 0"
        data-reveal="scale"
        class="max-w-6xl mx-auto px-4 sm:px-6"
      >
        <div class="bg-[#0F1A2E] rounded-2xl border border-white/15 p-10 text-center space-y-4">
          <h2 class="text-base font-semibold text-[#F1F5F9]">
            Tidak ada kategori atau produk yang cocok dengan filter saat ini
          </h2>
          <p class="text-sm text-[#94A3B8]">
            Coba kata kunci lain atau kembalikan semua filter untuk menampilkan seluruh kategori katalog.
          </p>
          <button
            type="button"
            @click="resetAllFilters"
            class="px-5 py-2.5 rounded-full bg-[#F1F5F9] text-[#0F172A] text-xs font-semibold hover:bg-white transition-colors min-h-[44px]"
          >
            Reset Filter &amp; Pencarian
          </button>
        </div>
      </div>

      <!-- 3D Concave Cylindrical Catalog Slider -->
      <div
        v-else
        :class="[
          'space-y-6 transition-opacity duration-150',
          isSearching ? 'opacity-60 pointer-events-none' : 'opacity-100',
        ]"
      >
        <Slider3D
          ref="sliderRef"
          :categories="filteredCategories"
          @active-change="handleActiveChange"
        />

        <!-- Active Category Focus Card -->
        <div v-if="activeCategory" class="max-w-5xl mx-auto px-4 sm:px-6">
          <div class="rounded-2xl bg-[#0F1A2E] border border-white/15 p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-5">
            <div class="space-y-1.5 min-w-0">
              <div class="flex flex-wrap items-center gap-2">
                <span class="px-2 py-0.5 rounded bg-[#3B82F6]/20 text-[#93C5FD] font-mono font-bold text-xs">
                  {{ activeCategory.order_label }}
                </span>
                <span class="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                  {{
                    activeCategory.products && activeCategory.products.length > 0
                      ? `${activeCategory.products.length} Produk`
                      : `${(activeCategory.sub_types_summary || []).length} Jenis Spesifikasi`
                  }}
                </span>
              </div>
              <h2 class="text-lg sm:text-xl font-semibold text-[#F1F5F9] leading-snug">
                {{ activeCategory.title }}
              </h2>
              <p v-if="activeCategory.subtitle || activeCategory.description" class="text-xs sm:text-sm text-[#94A3B8] line-clamp-2 max-w-2xl">
                {{ activeCategory.subtitle || activeCategory.description }}
              </p>
            </div>

            <div class="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                @click="openPreview(activeCategory)"
                class="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 rounded-full border border-white/20 text-xs font-semibold text-[#F1F5F9] hover:border-[#3B82F6] hover:bg-[#3B82F6]/10 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#3B82F6]"
              >
                <svg aria-hidden="true" class="w-3.5 h-3.5" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M1.5 8s2.5-4.5 6.5-4.5S14.5 8 14.5 8s-2.5 4.5-6.5 4.5S1.5 8 1.5 8z" />
                  <circle cx="8" cy="8" r="2" />
                </svg>
                <span>Pratinjau Cepat</span>
              </button>

              <Link
                :href="`/katalog/${activeCategory.slug}`"
                class="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-5 rounded-full bg-[#F1F5F9] hover:bg-white text-[#0F172A] text-xs font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#3B82F6]"
              >
                <span>Buka Halaman Kategori</span>
                <span aria-hidden="true">&rarr;</span>
              </Link>
            </div>
          </div>
        </div>

        <!-- Quick-Jump Category Pills -->
        <div class="max-w-5xl mx-auto px-4 sm:px-6 text-center space-y-3">
          <p class="text-[11px] font-medium text-slate-400 tracking-wide">
            Geser kartu atau gunakan tombol panah untuk memutar · Klik kartu untuk membuka halaman produk
          </p>
          <div class="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
            <button
              v-for="(cat, idx) in filteredCategories"
              :key="cat.id"
              type="button"
              @click="sliderRef?.rotateToIndex(idx)"
              :class="[
                'min-h-[36px] px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#3B82F6]',
                activeCategoryIdx === idx
                  ? 'bg-[#3B82F6] text-[#0B1220] border-[#3B82F6]'
                  : 'bg-[#0F1A2E] text-slate-300 border-white/15 hover:border-white/40 hover:text-white',
              ]"
            >
              {{ cat.order_label }} {{ cat.short_title }}
            </button>
          </div>
        </div>
      </div>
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

    <footer class="bg-[#080E1A] text-[#94A3B8] py-8 text-xs border-t border-white/10">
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
