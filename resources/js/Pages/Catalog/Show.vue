<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { Head, Link } from '@inertiajs/vue3';
import { prefersReducedMotion, useCountUp, useScrollReveal } from '@/composables/useScrollReveal';
import { createTiltHandlers } from '@/composables/useCardTilt';

interface ProductItem {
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

interface CategoryDetail {
  id: number;
  slug: string;
  order_label: string;
  short_title: string;
  title: string;
  subtitle: string | null;
  description: string | null;
  cover_image: string | null;
  sub_types_summary: string[] | null;
  products: ProductItem[];
}

interface CategoryLinkItem {
  id: number;
  slug: string;
  order_label: string;
  short_title: string;
  title: string;
  cover_image?: string | null;
}

const props = defineProps<{
  category: CategoryDetail;
  allCategories: CategoryLinkItem[];
  siteSettings?: Record<string, string>;
}>();

const mobileMenuOpen = ref(false);
const ribbonRef = ref<HTMLElement | null>(null);
const mainRef = ref<HTMLElement | null>(null);
const indicatorStyle = ref<{ transform: string; width: string; opacity: string }>({
  transform: 'translateX(0px)',
  width: '0px',
  opacity: '0',
});

const tilt = createTiltHandlers(3.5);

// Image Inspector (Lightbox Zoom + Pan)
const inspectedProduct = ref<{ name: string; brand: string | null; image: string } | null>(null);
const isZoomed = ref(false);
const zoomOrigin = ref('50% 50%');

function openInspector(prod: ProductItem) {
  const img = prod.image_url || props.category.cover_image;
  if (!img) return;
  isZoomed.value = false;
  zoomOrigin.value = '50% 50%';
  inspectedProduct.value = {
    name: prod.name,
    brand: prod.brand,
    image: img,
  };
}

function closeInspector() {
  inspectedProduct.value = null;
  isZoomed.value = false;
}

function toggleZoom() {
  isZoomed.value = !isZoomed.value;
  if (!isZoomed.value) {
    zoomOrigin.value = '50% 50%';
  }
}

function onInspectorPan(e: PointerEvent) {
  if (!isZoomed.value) return;
  const el = e.currentTarget as HTMLElement | null;
  if (!el) return;
  const rect = el.getBoundingClientRect();
  if (rect.width === 0 || rect.height === 0) return;
  const x = Math.min(100, Math.max(0, ((e.clientX - rect.left) / rect.width) * 100));
  const y = Math.min(100, Math.max(0, ((e.clientY - rect.top) / rect.height) * 100));
  zoomOrigin.value = `${x.toFixed(1)}% ${y.toFixed(1)}%`;
}

// One-click Copy SKU
const copiedSku = ref<string | null>(null);
let copyTimer: number | null = null;

async function copySku(sku: string) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(sku);
    } else {
      const ta = document.createElement('textarea');
      ta.value = sku;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    copiedSku.value = sku;
    if (copyTimer !== null) window.clearTimeout(copyTimer);
    copyTimer = window.setTimeout(() => {
      copiedSku.value = null;
    }, 1800);
  } catch {
    copiedSku.value = null;
  }
}

// Side-by-Side Comparison
const comparedIds = ref<number[]>([]);
const compareModalOpen = ref(false);

const comparedProducts = computed(() =>
  props.category.products.filter((p) => comparedIds.value.includes(p.id)),
);

function isCompared(id: number) {
  return comparedIds.value.includes(id);
}

function toggleCompare(id: number) {
  if (comparedIds.value.includes(id)) {
    comparedIds.value = comparedIds.value.filter((item) => item !== id);
    if (comparedIds.value.length < 2) {
      compareModalOpen.value = false;
    }
  } else if (comparedIds.value.length < 3) {
    comparedIds.value = [...comparedIds.value, id];
  }
}

function clearCompare() {
  comparedIds.value = [];
  compareModalOpen.value = false;
}

function openCompareModal() {
  if (comparedIds.value.length >= 2) {
    compareModalOpen.value = true;
  }
}

// Lock body scroll when either modal is open
watch([inspectedProduct, compareModalOpen], ([ins, cmp]) => {
  if (typeof document === 'undefined') return;
  document.body.style.overflow = ins || cmp ? 'hidden' : '';
});

// Prev / Next Category navigation
const currentCategoryIdx = computed(() =>
  props.allCategories.findIndex((c) => c.slug === props.category.slug),
);

const prevCategory = computed<CategoryLinkItem | null>(() => {
  const list = props.allCategories;
  if (list.length <= 1 || currentCategoryIdx.value < 0) return null;
  return list[(currentCategoryIdx.value - 1 + list.length) % list.length];
});

const nextCategory = computed<CategoryLinkItem | null>(() => {
  const list = props.allCategories;
  if (list.length <= 1 || currentCategoryIdx.value < 0) return null;
  return list[(currentCategoryIdx.value + 1) % list.length];
});

const { rescan: rescanReveals } = useScrollReveal(mainRef, () => props.category.slug);
const { restart: restartCountUp } = useCountUp(mainRef, () => props.category.slug);

function updateRibbonIndicator() {
  const ribbon = ribbonRef.value;
  if (!ribbon) return;
  const activeEl = ribbon.querySelector<HTMLElement>('[data-active-category="true"]');
  if (!activeEl) {
    indicatorStyle.value = { transform: 'translateX(0px)', width: '0px', opacity: '0' };
    return;
  }
  indicatorStyle.value = {
    transform: `translateX(${activeEl.offsetLeft}px)`,
    width: `${activeEl.offsetWidth}px`,
    opacity: '1',
  };
}

function scrollActiveRibbonIntoView() {
  nextTick(() => {
    const activeEl = ribbonRef.value?.querySelector<HTMLElement>('[data-active-category="true"]');
    activeEl?.scrollIntoView({
      inline: 'nearest',
      block: 'nearest',
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    });
    updateRibbonIndicator();
  });
}

function onCategorySwapped() {
  rescanReveals();
  restartCountUp();
  updateRibbonIndicator();
}

watch(
  () => props.category.slug,
  () => {
    mobileMenuOpen.value = false;
    comparedIds.value = [];
    compareModalOpen.value = false;
    inspectedProduct.value = null;
    isZoomed.value = false;
    scrollActiveRibbonIntoView();
  },
);

function onKeyDown(e: KeyboardEvent) {
  if (e.key === 'Escape') {
    if (inspectedProduct.value) {
      closeInspector();
    } else if (compareModalOpen.value) {
      compareModalOpen.value = false;
    } else {
      mobileMenuOpen.value = false;
    }
  }
}

function onResize() {
  updateRibbonIndicator();
}

onMounted(() => {
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('resize', onResize, { passive: true });
  scrollActiveRibbonIntoView();
  if (typeof document !== 'undefined' && 'fonts' in document) {
    document.fonts.ready.then(() => updateRibbonIndicator());
  }
});

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeyDown);
  window.removeEventListener('resize', onResize);
  if (copyTimer !== null) {
    window.clearTimeout(copyTimer);
    copyTimer = null;
  }
  if (typeof document !== 'undefined') {
    document.body.style.overflow = '';
  }
});

const inaprocUrl = computed(
  () => props.siteSettings?.inaproc_url?.trim() || 'https://katalog.inaproc.id/agung-wijaya-nitya',
);

const companyName = computed(
  () => props.siteSettings?.company_name?.trim() || 'PT Agung Wijaya Nitya',
);

const companyAddress = computed(
  () => props.siteSettings?.company_address?.trim() || 'Kabupaten Badung, Bali',
);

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

function splitSpecs(specs: string | null): string[] {
  if (!specs) return [];
  return specs
    .split(',')
    .map((item) => item.trim())
    .filter((item) => item.length > 0);
}

const isSingleProduct = computed(() => props.category.products.length === 1);

const gridColumnsClass = computed(() =>
  props.category.products.length === 2
    ? 'grid-cols-1 md:grid-cols-2 max-w-4xl mx-auto gap-10 lg:gap-14'
    : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10',
);
</script>

<template>
  <div class="min-h-screen bg-white text-[#111116] flex flex-col font-sans antialiased selection:bg-[#3f52d6] selection:text-white">
    <Head :title="`${category.title} - Katalog ${companyName}`" />

    <!-- Top Navbar -->
    <header class="bg-[#171721] text-white border-b border-white/10">
      <div class="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        <Link
          href="/"
          class="flex items-center gap-2.5 min-w-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8192ff] rounded"
        >
          <img src="/images/logo-awn-transparent.png" alt="Logo PT Agung Wijaya Nitya" class="w-8 h-8 object-contain shrink-0" />
          <span class="font-semibold text-sm tracking-tight sm:hidden">Agung Nitya</span>
          <span class="font-semibold text-sm tracking-tight hidden sm:inline">{{ companyName }}</span>
        </Link>

        <nav class="hidden md:flex items-center gap-7 text-xs font-medium" aria-label="Navigasi Halaman Katalog">
          <Link
            href="/"
            class="inline-flex items-center min-h-[44px] text-slate-300 hover:text-white transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8192ff] rounded"
          >
            Beranda
          </Link>
          <Link
            href="/katalog"
            class="inline-flex items-center min-h-[44px] text-white font-semibold underline underline-offset-8 decoration-2 decoration-[#8192ff] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8192ff] rounded"
            aria-current="page"
          >
            Katalog
          </Link>
          <Link
            href="/artikel"
            class="inline-flex items-center min-h-[44px] text-slate-300 hover:text-white transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8192ff] rounded"
          >
            Artikel
          </Link>
        </nav>

        <div class="flex items-center gap-2">
          <a
            href="/#kontak"
            class="hidden sm:inline-flex items-center justify-center min-h-[38px] px-4 rounded-full bg-[#3f52d6] hover:bg-[#3244be] text-white text-xs font-semibold transition-colors whitespace-nowrap focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8192ff]"
          >
            Minta Penawaran
          </a>
          <button
            type="button"
            class="md:hidden inline-flex items-center justify-center w-11 h-11 min-w-[44px] min-h-[44px] p-0 rounded-xl shrink-0 border border-white/20 text-white hover:bg-white/10 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8192ff]"
            :aria-expanded="mobileMenuOpen"
            :aria-label="mobileMenuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'"
            aria-controls="catalog-mobile-nav"
            @click="mobileMenuOpen = !mobileMenuOpen"
          >
            <span class="sr-only">{{ mobileMenuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi' }}</span>
            <svg
              aria-hidden="true"
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <path v-if="!mobileMenuOpen" d="M4 7h16M4 12h16M4 17h16" />
              <path v-else d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>
      </div>

      <Transition name="mobile-drawer">
        <nav
          v-if="mobileMenuOpen"
          id="catalog-mobile-nav"
          class="md:hidden bg-[#171721] border-t border-white/10 px-4 py-3 flex flex-col gap-1"
          aria-label="Navigasi Mobile"
        >
          <Link
            href="/"
            class="flex items-center min-h-[44px] px-3 rounded-xl text-sm text-slate-300 hover:text-white hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8192ff]"
          >
            Beranda
          </Link>
          <Link
            href="/katalog"
            class="flex items-center min-h-[44px] px-3 rounded-xl text-sm font-semibold text-white bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8192ff]"
            aria-current="page"
          >
            Katalog
          </Link>
          <Link
            href="/artikel"
            class="flex items-center min-h-[44px] px-3 rounded-xl text-sm text-slate-300 hover:text-white hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8192ff]"
          >
            Artikel
          </Link>
          <a
            href="/#kontak"
            class="flex items-center min-h-[44px] px-3 rounded-xl text-sm font-semibold text-white hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8192ff]"
          >
            Minta Penawaran
          </a>
        </nav>
      </Transition>
    </header>

    <!-- Horizontal Category Lineup Ribbon -->
    <nav aria-label="Pilih Kategori Katalog" class="bg-[#f5f5f7] border-b border-slate-200/80">
      <div
        ref="ribbonRef"
        class="relative max-w-6xl mx-auto px-4 sm:px-6 flex items-center gap-6 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        <Link
          v-for="item in allCategories"
          :key="item.id"
          :href="`/katalog/${item.slug}`"
          :data-active-category="item.slug === category.slug ? 'true' : undefined"
          :aria-current="item.slug === category.slug ? 'page' : undefined"
          :class="[
            'inline-flex items-center min-h-[48px] whitespace-nowrap text-xs transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3f52d6] rounded-t',
            item.slug === category.slug
              ? 'text-[#111116] font-semibold'
              : 'text-[#575766] hover:text-[#111116]',
          ]"
        >
          {{ item.short_title }}
        </Link>
        <span
          aria-hidden="true"
          class="ribbon-indicator pointer-events-none absolute bottom-0 left-0 h-[2px] bg-[#111116] rounded-full transition-[transform,width,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
          :style="indicatorStyle"
        />
      </div>
    </nav>

    <main ref="mainRef" class="page-enter flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 pt-8 pb-20 sm:pt-12 sm:pb-24">
      <Transition name="catalog-swap" mode="out-in" @after-enter="onCategorySwapped">
        <div :key="category.slug">
          <!-- Airy Title Band -->
          <section aria-label="Judul Kategori" class="pb-8 sm:pb-10">
            <nav aria-label="Breadcrumb" class="flex flex-wrap items-center gap-1.5 text-xs text-[#575766] mb-3">
              <Link
                href="/"
                class="inline-flex items-center min-h-[32px] hover:text-[#3f52d6] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3f52d6] rounded"
              >
                Beranda
              </Link>
              <span aria-hidden="true">/</span>
              <Link
                href="/katalog"
                class="inline-flex items-center min-h-[32px] hover:text-[#3f52d6] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3f52d6] rounded"
              >
                Katalog
              </Link>
              <span aria-hidden="true">/</span>
              <span class="font-medium text-[#111116]">{{ category.short_title }}</span>
            </nav>

            <h1 data-reveal="mask" class="text-3xl sm:text-5xl font-semibold tracking-[-0.025em] text-[#111116] leading-[1.08]">
              {{ category.title }}
            </h1>
            <p v-if="category.products.length >= 2" class="mt-3 text-xs sm:text-sm text-[#575766]">
              Klik gambar untuk memperbesar detail, atau pilih maksimal 3 produk untuk dibandingkan berdampingan.
            </p>
          </section>

          <!-- Centered Hardware Lineup Showcase -->
          <section aria-label="Lini Produk">
            <!-- Empty State (0 products) -->
            <div v-if="category.products.length === 0" data-reveal="scale" class="max-w-xl mx-auto text-center space-y-5 py-4">
              <div
                v-if="category.cover_image"
                class="rounded-[28px] bg-[#f5f5f7] p-8 sm:p-10 flex items-center justify-center max-w-md mx-auto"
              >
                <img
                  :src="category.cover_image"
                  :alt="category.short_title"
                  class="brightness-[1.05] contrast-[1.04] mix-blend-multiply max-h-52 w-auto object-contain"
                />
              </div>

              <h2 class="text-xl sm:text-2xl font-semibold text-[#111116]">
                Belum ada item rinci untuk {{ category.short_title }}
              </h2>
              <p class="text-sm text-[#4a4a58] leading-relaxed">
                Daftar produk kategori ini sedang diperbarui. Anda dapat melihat penayangan aktif langsung di etalase INAPROC atau mengirimkan spesifikasi kebutuhan instansi Anda.
              </p>
              <p v-if="category.sub_types_summary?.length" class="text-xs text-[#575766] leading-relaxed">
                Cakupan jenis: {{ category.sub_types_summary.join(', ') }}.
              </p>

              <div class="flex flex-wrap items-center justify-center gap-3 pt-2">
                <a
                  :href="inaprocUrl"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="inline-flex items-center justify-center min-h-[44px] px-6 rounded-full bg-[#3f52d6] hover:bg-[#3244be] text-white text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3f52d6]"
                >
                  Buka Etalase INAPROC
                </a>
                <a
                  :href="`/?produk=${encodeURIComponent(category.title)}#kontak`"
                  class="inline-flex items-center justify-center min-h-[44px] px-2 text-sm font-medium text-[#3f52d6] hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3f52d6] rounded"
                >
                  Tanyakan Pengadaan
                </a>
              </div>
            </div>

            <!-- Single Product Centered Flagship (1 product) -->
            <div v-else-if="isSingleProduct">
              <article
                v-for="prod in category.products"
                :key="prod.id"
                data-reveal="scale"
                class="group max-w-2xl mx-auto text-center"
              >
                <div
                  class="tilt-surface relative rounded-[28px] bg-[#f5f5f7] p-10 sm:p-14 flex items-center justify-center min-h-[280px] sm:min-h-[340px] cursor-zoom-in group-hover:shadow-[0_18px_36px_-22px_rgba(17,17,22,0.22)] overflow-hidden"
                  @pointermove="tilt.onPointerMove"
                  @pointerleave="tilt.onPointerLeave"
                  @click="openInspector(prod)"
                >
                  <button
                    v-if="prod.image_url || category.cover_image"
                    type="button"
                    :aria-label="`Perbesar gambar ${prod.name}`"
                    @click.stop="openInspector(prod)"
                    class="z-10 absolute top-4 right-4 inline-flex items-center gap-1.5 min-h-[36px] px-3 rounded-full bg-white/95 border border-slate-200 text-xs font-medium text-[#111116] hover:border-[#3f52d6] hover:text-[#3f52d6] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#3f52d6]"
                  >
                    <svg aria-hidden="true" class="w-3.5 h-3.5" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
                      <circle cx="7" cy="7" r="4.5" />
                      <path d="M10.5 10.5L14 14M7 5v4M5 7h4" />
                    </svg>
                    <span>Perbesar</span>
                  </button>

                  <img
                    v-if="prod.image_url || category.cover_image"
                    :src="prod.image_url || category.cover_image || ''"
                    :alt="prod.name"
                    class="brightness-[1.05] contrast-[1.04] mix-blend-multiply max-h-64 sm:max-h-72 w-auto object-contain transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-1 group-hover:scale-[1.03] motion-reduce:transform-none"
                  />
                  <div v-else class="text-xs font-medium text-[#575766]">
                    Foto produk tersedia di INAPROC
                  </div>
                </div>

                <div class="mt-7 space-y-2">
                  <div v-if="prod.brand" class="text-xs font-semibold text-[#3f52d6] uppercase tracking-wider">
                    {{ prod.brand }}
                  </div>
                  <h2 class="text-2xl sm:text-3xl font-semibold tracking-tight text-[#111116] leading-snug">
                    {{ prod.name }}
                  </h2>
                  <div class="text-lg font-semibold font-mono tabular-nums text-[#111116] pt-1">
                    {{ formatPrice(prod.price) }}
                  </div>
                </div>

                <div class="mt-5 flex flex-wrap items-center justify-center gap-4">
                  <a
                    :href="prod.inaproc_url || inaprocUrl"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="inline-flex items-center justify-center min-h-[44px] px-6 rounded-full bg-[#3f52d6] hover:bg-[#3244be] text-white text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3f52d6]"
                  >
                    Lihat di INAPROC
                  </a>
                  <a
                    :href="`/?produk=${encodeURIComponent(prod.name)}#kontak`"
                    class="inline-flex items-center justify-center min-h-[44px] px-2 text-sm font-medium text-[#3f52d6] hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3f52d6] rounded"
                  >
                    Minta Penawaran
                  </a>
                </div>

                <div
                  v-if="prod.tkdn_percent || prod.sku || splitSpecs(prod.specs).length"
                  class="mt-9 space-y-7"
                >
                  <div aria-hidden="true" data-reveal="line" class="h-px bg-slate-200 w-full" />

                  <div
                    v-if="prod.tkdn_percent || prod.sku"
                    class="grid grid-cols-1 sm:grid-cols-2 gap-6 max-w-md mx-auto"
                  >
                    <div v-if="prod.tkdn_percent">
                      <div
                        class="text-2xl font-semibold tabular-nums text-[#111116]"
                        :data-count-to="Number(prod.tkdn_percent)"
                        data-count-suffix="%"
                      >
                        {{ Number(prod.tkdn_percent) }}%
                      </div>
                      <div class="text-xs text-[#575766] mt-0.5">Nilai TKDN</div>
                    </div>
                    <div v-if="prod.sku" class="space-y-1">
                      <div class="inline-flex items-center justify-center gap-2 flex-wrap">
                        <span class="text-sm font-mono font-semibold text-[#111116] break-all">
                          {{ prod.sku }}
                        </span>
                        <button
                          type="button"
                          :aria-label="`Salin kode SKU ${prod.sku}`"
                          @click="copySku(prod.sku)"
                          class="inline-flex items-center gap-1 min-h-[30px] px-2 rounded-lg border border-slate-200 bg-white text-[11px] font-medium text-[#4a4a58] hover:border-[#3f52d6] hover:text-[#3f52d6] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#3f52d6]"
                        >
                          <svg v-if="copiedSku === prod.sku" aria-hidden="true" class="w-3 h-3 text-emerald-600" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8.5l3 3 7-7" /></svg>
                          <span>{{ copiedSku === prod.sku ? 'Disalin' : 'Salin' }}</span>
                        </button>
                      </div>
                      <div class="text-xs text-[#575766]">Kode SKU</div>
                    </div>
                  </div>

                  <div v-if="splitSpecs(prod.specs).length" class="max-w-lg mx-auto">
                    <div class="text-xs font-medium text-[#575766] mb-2.5">Spesifikasi Utama</div>
                    <ul class="space-y-1.5 text-sm text-[#4a4a58]">
                      <li v-for="(spec, idx) in splitSpecs(prod.specs)" :key="idx">
                        {{ spec }}
                      </li>
                    </ul>
                  </div>
                </div>
              </article>
            </div>

            <!-- Centered Multi-Column Lineup (2+ products) -->
            <div v-else :class="['grid items-start', gridColumnsClass]">
              <article
                v-for="(prod, prodIdx) in category.products"
                :key="prod.id"
                data-reveal="scale"
                :data-reveal-delay="(prodIdx % 3) * 65"
                class="group flex flex-col text-center"
              >
                <div
                  :class="[
                    'tilt-surface relative rounded-[28px] bg-[#f5f5f7] aspect-[4/3] p-8 sm:p-10 flex items-center justify-center cursor-zoom-in overflow-hidden group-hover:shadow-[0_18px_36px_-22px_rgba(17,17,22,0.22)]',
                    isCompared(prod.id) ? 'ring-2 ring-[#3f52d6]' : '',
                  ]"
                  @pointermove="tilt.onPointerMove"
                  @pointerleave="tilt.onPointerLeave"
                  @click="openInspector(prod)"
                >
                  <button
                    v-if="prod.image_url || category.cover_image"
                    type="button"
                    :aria-label="`Perbesar gambar ${prod.name}`"
                    @click.stop="openInspector(prod)"
                    class="z-10 absolute top-3.5 right-3.5 inline-flex items-center gap-1 min-h-[34px] px-2.5 rounded-full bg-white/95 border border-slate-200 text-[11px] font-medium text-[#111116] hover:border-[#3f52d6] hover:text-[#3f52d6] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#3f52d6]"
                  >
                    <svg aria-hidden="true" class="w-3.5 h-3.5" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
                      <circle cx="7" cy="7" r="4.5" />
                      <path d="M10.5 10.5L14 14M7 5v4M5 7h4" />
                    </svg>
                    <span class="hidden sm:inline">Perbesar</span>
                  </button>

                  <img
                    v-if="prod.image_url || category.cover_image"
                    :src="prod.image_url || category.cover_image || ''"
                    :alt="prod.name"
                    class="brightness-[1.05] contrast-[1.04] mix-blend-multiply max-h-full w-auto object-contain transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-1 group-hover:scale-[1.03] motion-reduce:transform-none"
                  />
                  <div v-else class="text-xs font-medium text-[#575766]">
                    Foto produk tersedia di INAPROC
                  </div>
                </div>

                <div class="mt-6 flex flex-col items-center">
                  <div v-if="prod.brand" class="text-xs font-semibold text-[#3f52d6] uppercase tracking-wider">
                    {{ prod.brand }}
                  </div>
                  <h2 class="mt-1.5 text-xl sm:text-2xl font-semibold tracking-tight text-[#111116] leading-snug max-w-sm">
                    {{ prod.name }}
                  </h2>
                  <div class="mt-3 text-base font-semibold font-mono tabular-nums text-[#111116]">
                    {{ formatPrice(prod.price) }}
                  </div>

                  <div class="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                    <a
                      :href="prod.inaproc_url || inaprocUrl"
                      target="_blank"
                      rel="noopener noreferrer"
                      class="inline-flex items-center justify-center min-h-[44px] px-5 rounded-full bg-[#3f52d6] hover:bg-[#3244be] text-white text-xs sm:text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3f52d6]"
                    >
                      Lihat di INAPROC
                    </a>
                    <a
                      :href="`/?produk=${encodeURIComponent(prod.name)}#kontak`"
                      class="inline-flex items-center justify-center min-h-[44px] px-2 text-xs sm:text-sm font-medium text-[#3f52d6] hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3f52d6] rounded"
                    >
                      Minta Penawaran
                    </a>
                  </div>

                  <button
                    type="button"
                    :disabled="!isCompared(prod.id) && comparedIds.length >= 3"
                    :title="!isCompared(prod.id) && comparedIds.length >= 3 ? 'Maksimal 3 produk untuk dibandingkan' : undefined"
                    @click="toggleCompare(prod.id)"
                    :class="[
                      'mt-3 inline-flex items-center gap-1.5 min-h-[36px] px-3.5 rounded-full border text-xs font-semibold transition-colors disabled:opacity-45 disabled:cursor-not-allowed focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#3f52d6]',
                      isCompared(prod.id)
                        ? 'bg-[#111116] text-white border-[#111116]'
                        : 'bg-white text-[#4a4a58] border-slate-200 hover:border-[#111116] hover:text-[#111116]',
                    ]"
                  >
                    <span>{{ isCompared(prod.id) ? '✓ Dibandingkan' : '+ Bandingkan' }}</span>
                  </button>
                </div>

                <div
                  v-if="prod.tkdn_percent || prod.sku || splitSpecs(prod.specs).length"
                  class="mt-8 space-y-6"
                >
                  <div aria-hidden="true" data-reveal="line" class="h-px bg-slate-200 w-full" />

                  <div v-if="prod.tkdn_percent">
                    <div
                      class="text-2xl font-semibold tabular-nums text-[#111116]"
                      :data-count-to="Number(prod.tkdn_percent)"
                      data-count-suffix="%"
                    >
                      {{ Number(prod.tkdn_percent) }}%
                    </div>
                    <div class="text-xs text-[#575766] mt-0.5">Nilai TKDN</div>
                  </div>

                  <div v-if="prod.sku" class="space-y-1">
                    <div class="inline-flex items-center justify-center gap-2 flex-wrap">
                      <span class="text-sm font-mono font-semibold text-[#111116]">
                        {{ prod.sku }}
                      </span>
                      <button
                        type="button"
                        :aria-label="`Salin kode SKU ${prod.sku}`"
                        @click="copySku(prod.sku)"
                        class="inline-flex items-center gap-1 min-h-[30px] px-2 rounded-lg border border-slate-200 bg-white text-[11px] font-medium text-[#4a4a58] hover:border-[#3f52d6] hover:text-[#3f52d6] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#3f52d6]"
                      >
                        <svg v-if="copiedSku === prod.sku" aria-hidden="true" class="w-3 h-3 text-emerald-600" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8.5l3 3 7-7" /></svg>
                        <span>{{ copiedSku === prod.sku ? 'Disalin' : 'Salin' }}</span>
                      </button>
                    </div>
                    <div class="text-xs text-[#575766]">Kode SKU</div>
                  </div>

                  <div v-if="splitSpecs(prod.specs).length" class="max-w-xs mx-auto">
                    <div class="text-xs font-medium text-[#575766] mb-2">Spesifikasi</div>
                    <ul class="space-y-1.5 text-sm text-[#4a4a58]">
                      <li v-for="(spec, idx) in splitSpecs(prod.specs)" :key="idx">
                        {{ spec }}
                      </li>
                    </ul>
                  </div>
                </div>
              </article>
            </div>
          </section>

          <!-- Prev / Next Category Band -->
          <section
            v-if="prevCategory && nextCategory"
            aria-label="Navigasi Kategori Lainnya"
            class="mt-16 pt-10 border-t border-slate-200"
          >
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Link
                :href="`/katalog/${prevCategory.slug}`"
                class="group rounded-2xl bg-[#f5f5f7] hover:bg-[#ededf2] p-5 flex items-center gap-4 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#3f52d6]"
              >
                <div v-if="prevCategory.cover_image" class="w-16 h-16 rounded-xl bg-white p-2 shrink-0 flex items-center justify-center border border-slate-200/70">
                  <img :src="prevCategory.cover_image" :alt="prevCategory.short_title" class="max-h-full w-auto object-contain mix-blend-multiply" />
                </div>
                <div class="min-w-0">
                  <div class="text-xs font-medium text-[#575766] flex items-center gap-1">
                    <span aria-hidden="true" class="inline-block transition-transform duration-200 group-hover:-translate-x-0.5 motion-reduce:transform-none">&larr;</span>
                    <span>Kategori Sebelumnya</span>
                  </div>
                  <div class="text-sm sm:text-base font-semibold text-[#111116] truncate mt-0.5">
                    {{ prevCategory.short_title }}
                  </div>
                </div>
              </Link>

              <Link
                :href="`/katalog/${nextCategory.slug}`"
                class="group rounded-2xl bg-[#f5f5f7] hover:bg-[#ededf2] p-5 flex items-center justify-end text-right gap-4 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#3f52d6]"
              >
                <div class="min-w-0">
                  <div class="text-xs font-medium text-[#575766] flex items-center justify-end gap-1">
                    <span>Kategori Berikutnya</span>
                    <span aria-hidden="true" class="inline-block transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transform-none">&rarr;</span>
                  </div>
                  <div class="text-sm sm:text-base font-semibold text-[#111116] truncate mt-0.5">
                    {{ nextCategory.short_title }}
                  </div>
                </div>
                <div v-if="nextCategory.cover_image" class="w-16 h-16 rounded-xl bg-white p-2 shrink-0 flex items-center justify-center border border-slate-200/70">
                  <img :src="nextCategory.cover_image" :alt="nextCategory.short_title" class="max-h-full w-auto object-contain mix-blend-multiply" />
                </div>
              </Link>
            </div>
          </section>
        </div>
      </Transition>
    </main>

    <!-- Floating Bottom Comparison Tray -->
    <Teleport to="body">
      <Transition name="tray-rise">
        <div
          v-if="comparedIds.length >= 1 && !compareModalOpen"
          class="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-2rem)] max-w-2xl bg-[#171721] text-white rounded-2xl shadow-2xl border border-white/15 px-4 py-3 flex flex-wrap items-center justify-between gap-3"
        >
          <div class="min-w-0">
            <div class="text-xs font-semibold tabular-nums">
              {{ comparedIds.length }} dari 3 produk dipilih
            </div>
            <div class="text-[11px] text-slate-300 truncate max-w-xs sm:max-w-md">
              {{ comparedProducts.map((p) => p.name).join(' · ') }}
            </div>
          </div>

          <div class="flex items-center gap-2">
            <button
              type="button"
              @click="clearCompare"
              class="min-h-[38px] px-3 rounded-full text-xs font-medium text-slate-300 hover:text-white hover:bg-white/10 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#8192ff]"
            >
              Bersihkan
            </button>
            <button
              type="button"
              :disabled="comparedIds.length < 2"
              @click="openCompareModal"
              class="min-h-[38px] px-4 rounded-full bg-[#5266eb] hover:bg-[#4256dc] text-white text-xs font-semibold transition-colors disabled:opacity-45 disabled:cursor-not-allowed focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#8192ff]"
            >
              Bandingkan ({{ comparedIds.length }})
            </button>
          </div>
        </div>
      </Transition>

      <!-- Image Zoom Inspector Modal -->
      <Transition name="backdrop-fade">
        <div
          v-if="inspectedProduct"
          class="fixed inset-0 z-50 bg-[#111116]/75 backdrop-blur-[2px]"
          aria-hidden="true"
          @click="closeInspector"
        />
      </Transition>

      <Transition name="modal-pop">
        <div
          v-if="inspectedProduct"
          role="dialog"
          aria-modal="true"
          :aria-label="`Detail gambar ${inspectedProduct.name}`"
          class="fixed inset-4 sm:inset-10 z-50 bg-white rounded-3xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden max-w-5xl mx-auto"
        >
          <div class="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between gap-4">
            <div class="min-w-0">
              <div v-if="inspectedProduct.brand" class="text-[11px] font-semibold uppercase tracking-wider text-[#3f52d6]">
                {{ inspectedProduct.brand }}
              </div>
              <h2 class="text-sm sm:text-base font-semibold text-[#111116] truncate">
                {{ inspectedProduct.name }}
              </h2>
            </div>

            <div class="flex items-center gap-2 shrink-0">
              <button
                type="button"
                @click="toggleZoom"
                class="min-h-[38px] px-3.5 rounded-full border border-slate-300 text-xs font-semibold text-[#111116] hover:border-[#3f52d6] hover:text-[#3f52d6] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#3f52d6]"
              >
                {{ isZoomed ? 'Perkecil (1x)' : 'Perbesar (1.75x)' }}
              </button>
              <button
                type="button"
                aria-label="Tutup tampilan gambar"
                @click="closeInspector"
                class="inline-flex items-center justify-center w-10 h-10 rounded-full border border-slate-200 text-[#4a4a58] hover:text-[#111116] hover:border-slate-400 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#3f52d6]"
              >
                <svg aria-hidden="true" class="w-4 h-4" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"><path d="M4 4l8 8M12 4l-8 8" /></svg>
              </button>
            </div>
          </div>

          <div
            :class="[
              'flex-1 bg-[#f5f5f7] flex items-center justify-center overflow-hidden p-6 select-none',
              isZoomed ? 'cursor-zoom-out' : 'cursor-zoom-in',
            ]"
            @click="toggleZoom"
            @pointermove="onInspectorPan"
          >
            <img
              :src="inspectedProduct.image"
              :alt="inspectedProduct.name"
              class="max-h-full max-w-full object-contain mix-blend-multiply transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
              :style="{
                transform: isZoomed ? 'scale(1.75)' : 'scale(1)',
                transformOrigin: zoomOrigin,
              }"
            />
          </div>

          <div class="px-5 py-2.5 bg-white border-t border-slate-100 text-center text-xs text-[#575766]">
            {{ isZoomed ? 'Geser kursor untuk melihat area lain, klik gambar untuk kembali ke 1x.' : 'Klik gambar atau tombol Perbesar untuk meninjau detail fisik produk.' }}
          </div>
        </div>
      </Transition>

      <!-- Side-by-Side Comparison Modal -->
      <Transition name="backdrop-fade">
        <div
          v-if="compareModalOpen"
          class="fixed inset-0 z-50 bg-[#111116]/65 backdrop-blur-[2px]"
          aria-hidden="true"
          @click="compareModalOpen = false"
        />
      </Transition>

      <Transition name="modal-pop">
        <div
          v-if="compareModalOpen"
          role="dialog"
          aria-modal="true"
          aria-label="Perbandingan spesifikasi produk"
          class="fixed inset-4 sm:inset-8 z-50 bg-white rounded-3xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden max-w-6xl mx-auto"
        >
          <div class="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
            <div>
              <span class="text-[11px] font-semibold uppercase tracking-wider text-[#3f52d6]">
                {{ category.short_title }}
              </span>
              <h2 class="text-lg font-semibold text-[#111116]">
                Perbandingan {{ comparedProducts.length }} Produk
              </h2>
            </div>

            <button
              type="button"
              aria-label="Tutup perbandingan"
              @click="compareModalOpen = false"
              class="inline-flex items-center justify-center w-10 h-10 rounded-full border border-slate-200 text-[#4a4a58] hover:text-[#111116] hover:border-slate-400 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#3f52d6]"
            >
              <svg aria-hidden="true" class="w-4 h-4" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"><path d="M4 4l8 8M12 4l-8 8" /></svg>
            </button>
          </div>

          <div class="flex-1 overflow-auto p-6">
            <div class="overflow-x-auto">
              <table class="w-full min-w-[600px] border-collapse text-left text-sm">
                <thead>
                  <tr class="border-b border-slate-200">
                    <th class="py-3 pr-4 w-36 align-top text-xs font-semibold uppercase tracking-wider text-[#575766]">
                      Atribut
                    </th>
                    <th
                      v-for="prod in comparedProducts"
                      :key="prod.id"
                      class="py-3 px-4 align-top"
                    >
                      <div class="rounded-2xl bg-[#f5f5f7] h-36 p-4 flex items-center justify-center mb-3">
                        <img
                          v-if="prod.image_url || category.cover_image"
                          :src="prod.image_url || category.cover_image || ''"
                          :alt="prod.name"
                          class="max-h-full w-auto object-contain mix-blend-multiply"
                        />
                      </div>
                      <div class="font-semibold text-[#111116] leading-snug">{{ prod.name }}</div>
                    </th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100">
                  <tr>
                    <td class="py-3.5 pr-4 text-xs font-semibold text-[#575766]">Merek</td>
                    <td v-for="prod in comparedProducts" :key="prod.id" class="py-3.5 px-4 text-[#111116]">
                      {{ prod.brand || '-' }}
                    </td>
                  </tr>
                  <tr>
                    <td class="py-3.5 pr-4 text-xs font-semibold text-[#575766]">Harga</td>
                    <td v-for="prod in comparedProducts" :key="prod.id" class="py-3.5 px-4 font-mono font-semibold tabular-nums text-[#111116]">
                      {{ formatPrice(prod.price) }}
                    </td>
                  </tr>
                  <tr>
                    <td class="py-3.5 pr-4 text-xs font-semibold text-[#575766]">Nilai TKDN</td>
                    <td v-for="prod in comparedProducts" :key="prod.id" class="py-3.5 px-4">
                      <template v-if="prod.tkdn_percent">
                        <div class="font-semibold tabular-nums text-[#111116] mb-1">
                          {{ Number(prod.tkdn_percent) }}%
                        </div>
                        <div class="h-2 w-full max-w-[160px] rounded-full bg-slate-200 overflow-hidden">
                          <div
                            class="h-full rounded-full bg-[#3f52d6] transition-[width] duration-300"
                            :style="{ width: `${Math.min(100, Math.max(0, Number(prod.tkdn_percent)))}%` }"
                          />
                        </div>
                      </template>
                      <span v-else class="text-[#575766]">-</span>
                    </td>
                  </tr>
                  <tr>
                    <td class="py-3.5 pr-4 text-xs font-semibold text-[#575766]">Kode SKU</td>
                    <td v-for="prod in comparedProducts" :key="prod.id" class="py-3.5 px-4 font-mono text-xs text-[#111116]">
                      {{ prod.sku || '-' }}
                    </td>
                  </tr>
                  <tr>
                    <td class="py-3.5 pr-4 text-xs font-semibold text-[#575766] align-top">Spesifikasi</td>
                    <td v-for="prod in comparedProducts" :key="prod.id" class="py-3.5 px-4 align-top">
                      <ul v-if="splitSpecs(prod.specs).length" class="space-y-1 text-xs text-[#4a4a58]">
                        <li v-for="(spec, idx) in splitSpecs(prod.specs)" :key="idx">
                          {{ spec }}
                        </li>
                      </ul>
                      <span v-else class="text-[#575766]">-</span>
                    </td>
                  </tr>
                  <tr>
                    <td class="py-4 pr-4 text-xs font-semibold text-[#575766]">Tindakan</td>
                    <td v-for="prod in comparedProducts" :key="prod.id" class="py-4 px-4">
                      <div class="flex flex-col items-start gap-2">
                        <a
                          :href="prod.inaproc_url || inaprocUrl"
                          target="_blank"
                          rel="noopener noreferrer"
                          class="inline-flex items-center justify-center min-h-[38px] px-4 rounded-full bg-[#3f52d6] hover:bg-[#3244be] text-white text-xs font-semibold transition-colors"
                        >
                          Lihat di INAPROC
                        </a>
                        <a
                          :href="`/?produk=${encodeURIComponent(prod.name)}#kontak`"
                          class="text-xs font-semibold text-[#3f52d6] hover:underline"
                        >
                          Minta Penawaran
                        </a>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div class="px-6 py-3.5 border-t border-slate-200 bg-slate-50 flex items-center justify-between gap-3">
            <button
              type="button"
              @click="clearCompare"
              class="min-h-[40px] px-4 rounded-full border border-slate-300 text-xs font-semibold text-[#111116] hover:border-[#111116] transition-colors"
            >
              Bersihkan Pilihan
            </button>
            <button
              type="button"
              @click="compareModalOpen = false"
              class="min-h-[40px] px-5 rounded-full bg-[#111116] text-white text-xs font-semibold hover:bg-slate-800 transition-colors"
            >
              Selesai
            </button>
          </div>
        </div>
      </Transition>
    </Teleport>

    <footer class="bg-[#171721] text-slate-300 py-8 text-xs border-t border-white/10">
      <div class="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <span>{{ companyName }} &middot; {{ companyAddress }}</span>
        <div class="flex items-center gap-4">
          <Link
            href="/"
            class="inline-flex items-center min-h-[44px] text-slate-300 hover:text-white transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8192ff] rounded"
          >
            Beranda
          </Link>
          <Link
            href="/katalog"
            class="inline-flex items-center min-h-[44px] text-slate-300 hover:text-white transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8192ff] rounded"
          >
            Semua Katalog
          </Link>
        </div>
      </div>
    </footer>
  </div>
</template>
