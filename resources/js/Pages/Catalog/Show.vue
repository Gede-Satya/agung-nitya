<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { Head, Link } from '@inertiajs/vue3';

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

function scrollActiveRibbonIntoView() {
  nextTick(() => {
    const activeEl = ribbonRef.value?.querySelector<HTMLElement>('[data-active-category="true"]');
    activeEl?.scrollIntoView({ inline: 'nearest', block: 'nearest' });
  });
}

watch(
  () => props.category.id,
  () => {
    mobileMenuOpen.value = false;
    scrollActiveRibbonIntoView();
  }
);

function onKeyDown(e: KeyboardEvent) {
  if (e.key === 'Escape') {
    mobileMenuOpen.value = false;
  }
}

onMounted(() => {
  window.addEventListener('keydown', onKeyDown);
  scrollActiveRibbonIntoView();
});

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeyDown);
});

const inaprocUrl = computed(
  () => props.siteSettings?.inaproc_url?.trim() || 'https://katalog.inaproc.id/agung-wijaya-nitya'
);

const companyName = computed(
  () => props.siteSettings?.company_name?.trim() || 'PT Agung Wijaya Nitya'
);

const companyAddress = computed(
  () => props.siteSettings?.company_address?.trim() || 'Kabupaten Badung, Bali'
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
    : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10'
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
            class="md:hidden inline-flex items-center justify-center min-h-[44px] px-3 rounded-xl border border-white/20 text-xs font-medium text-white hover:bg-white/10 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8192ff]"
            :aria-expanded="mobileMenuOpen"
            aria-controls="catalog-mobile-nav"
            @click="mobileMenuOpen = !mobileMenuOpen"
          >
            {{ mobileMenuOpen ? 'Tutup' : 'Menu' }}
          </button>
        </div>
      </div>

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
    </header>

    <!-- Horizontal Category Lineup Ribbon -->
    <nav aria-label="Pilih Kategori Katalog" class="bg-[#f5f5f7] border-b border-slate-200/80">
      <div ref="ribbonRef" class="max-w-6xl mx-auto px-4 sm:px-6 flex items-center gap-6 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <Link
          v-for="item in allCategories"
          :key="item.id"
          :href="`/katalog/${item.slug}`"
          :data-active-category="item.slug === category.slug ? 'true' : undefined"
          :aria-current="item.slug === category.slug ? 'page' : undefined"
          :class="[
            'inline-flex items-center min-h-[48px] whitespace-nowrap text-xs transition-colors border-b-2 -mb-px focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3f52d6] rounded-t',
            item.slug === category.slug
              ? 'border-[#111116] text-[#111116] font-semibold'
              : 'border-transparent text-[#575766] hover:text-[#111116]',
          ]"
        >
          {{ item.short_title }}
        </Link>
      </div>
    </nav>

    <main class="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 pt-8 pb-16 sm:pt-12 sm:pb-24">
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

        <h1 class="text-3xl sm:text-5xl font-semibold tracking-[-0.025em] text-[#111116] leading-[1.08]">
          {{ category.title }}
        </h1>
      </section>

      <!-- Centered Hardware Lineup Showcase -->
      <section aria-label="Lini Produk">
        <!-- Empty State (0 products) -->
        <div v-if="category.products.length === 0" class="max-w-xl mx-auto text-center space-y-5 py-4">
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
            class="group max-w-2xl mx-auto text-center"
          >
            <div class="rounded-[28px] bg-[#f5f5f7] p-10 sm:p-14 flex items-center justify-center min-h-[280px] sm:min-h-[340px]">
              <img
                v-if="prod.image_url || category.cover_image"
                :src="prod.image_url || category.cover_image || ''"
                :alt="prod.name"
                class="brightness-[1.05] contrast-[1.04] mix-blend-multiply max-h-64 sm:max-h-72 w-auto object-contain transition-transform duration-300 group-hover:scale-[1.03] motion-reduce:transform-none"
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
              class="mt-9 pt-8 border-t border-slate-200 space-y-7"
            >
              <div
                v-if="prod.tkdn_percent || prod.sku"
                class="grid grid-cols-1 sm:grid-cols-2 gap-6 max-w-md mx-auto"
              >
                <div v-if="prod.tkdn_percent">
                  <div class="text-2xl font-semibold tabular-nums text-[#111116]">
                    {{ Number(prod.tkdn_percent) }}%
                  </div>
                  <div class="text-xs text-[#575766] mt-0.5">Nilai TKDN</div>
                </div>
                <div v-if="prod.sku">
                  <div class="text-sm font-mono font-semibold text-[#111116] break-all">
                    {{ prod.sku }}
                  </div>
                  <div class="text-xs text-[#575766] mt-0.5">Kode SKU</div>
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
            v-for="prod in category.products"
            :key="prod.id"
            class="group flex flex-col text-center"
          >
            <div class="rounded-[28px] bg-[#f5f5f7] aspect-[4/3] p-8 sm:p-10 flex items-center justify-center">
              <img
                v-if="prod.image_url || category.cover_image"
                :src="prod.image_url || category.cover_image || ''"
                :alt="prod.name"
                class="brightness-[1.05] contrast-[1.04] mix-blend-multiply max-h-full w-auto object-contain transition-transform duration-300 group-hover:scale-[1.03] motion-reduce:transform-none"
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

              <div class="mt-5 flex flex-wrap items-center justify-center gap-3">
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
            </div>

            <div
              v-if="prod.tkdn_percent || prod.sku || splitSpecs(prod.specs).length"
              class="mt-8 pt-8 border-t border-slate-200 space-y-6"
            >
              <div v-if="prod.tkdn_percent">
                <div class="text-2xl font-semibold tabular-nums text-[#111116]">
                  {{ Number(prod.tkdn_percent) }}%
                </div>
                <div class="text-xs text-[#575766] mt-0.5">Nilai TKDN</div>
              </div>

              <div v-if="prod.sku">
                <div class="text-sm font-mono font-semibold text-[#111116]">
                  {{ prod.sku }}
                </div>
                <div class="text-xs text-[#575766] mt-0.5">Kode SKU</div>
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
    </main>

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
