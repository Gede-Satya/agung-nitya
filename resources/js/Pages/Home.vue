<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { Head, Link, useForm } from '@inertiajs/vue3';
import MercuryHero from '@/Components/MercuryHero.vue';
import Slider3D, { CategoryItem } from '@/Components/Slider3D.vue';
import { useScrollReveal } from '@/composables/useScrollReveal';
import { createTiltHandlers } from '@/composables/useCardTilt';

interface PostSummary {
  id: number;
  title: string;
  slug: string;
  category: string;
  excerpt: string | null;
  cover_image: string | null;
  published_at: string | null;
}

const props = defineProps<{
  categories: CategoryItem[];
  siteSettings?: Record<string, string>;
  latestPosts?: PostSummary[];
}>();

const s = (key: string, fallback: string) => {
  const val = props.siteSettings?.[key];
  return val && val.trim().length > 0 ? val : fallback;
};

function formatPostDate(str: string | null) {
  if (!str) return '';
  return new Date(str).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

const inquirySent = ref(false);
const isHeaderScrolled = ref(false);
const mobileMenuOpen = ref(false);
const mainContentRef = ref<HTMLElement | null>(null);
const isMessagePrefilled = ref(false);
const emailCopied = ref(false);
const selectedQuickCats = ref<string[]>([]);
const tilt = createTiltHandlers(2.5);
let prefillTimer: number | null = null;
let emailCopyTimer: number | null = null;

const serviceOptions = [
  'Pengadaan Perangkat Keras LKPP',
  'Daya & Infrastruktur Server',
  'Perlengkapan Institusi',
  'Pemeliharaan Hardware',
];

const quickCategoryOptions = computed(() =>
  props.categories.slice(0, 8).map((c) => c.short_title),
);

const contactEmail = computed(() => s('company_email', 'info@agungwijayanitya.com'));

function triggerMessageHighlight() {
  isMessagePrefilled.value = false;
  window.requestAnimationFrame(() => {
    isMessagePrefilled.value = true;
    if (prefillTimer !== null) window.clearTimeout(prefillTimer);
    prefillTimer = window.setTimeout(() => {
      isMessagePrefilled.value = false;
    }, 1500);
  });
}

function toggleQuickCategory(label: string) {
  const idx = selectedQuickCats.value.indexOf(label);
  if (idx >= 0) {
    selectedQuickCats.value = selectedQuickCats.value.filter((item) => item !== label);
  } else {
    selectedQuickCats.value = [...selectedQuickCats.value, label];
  }

  const lineRegex = /^Kategori diminati:.*\n?\n?/;
  const baseBody = inquiryForm.message.replace(lineRegex, '').trimStart();
  if (selectedQuickCats.value.length > 0) {
    const prefix = `Kategori diminati: ${selectedQuickCats.value.join(', ')}\n`;
    inquiryForm.message = `${prefix}${baseBody}`;
  } else {
    inquiryForm.message = baseBody;
  }
  triggerMessageHighlight();
}

async function copyContactEmail() {
  try {
    const email = contactEmail.value;
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(email);
    } else {
      const ta = document.createElement('textarea');
      ta.value = email;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    emailCopied.value = true;
    if (emailCopyTimer !== null) window.clearTimeout(emailCopyTimer);
    emailCopyTimer = window.setTimeout(() => {
      emailCopied.value = false;
    }, 1800);
  } catch {
    emailCopied.value = false;
  }
}

useScrollReveal(mainContentRef);

type NavSectionId = 'hero' | 'pilar' | 'katalog' | 'kontak';

const navItems: { id: NavSectionId; href: string; label: string }[] = [
  { id: 'hero', href: '#hero', label: 'Beranda' },
  { id: 'pilar', href: '#pilar', label: 'Layanan' },
  { id: 'katalog', href: '#katalog', label: 'Katalog' },
  { id: 'kontak', href: '#kontak', label: 'Kontak' },
];

const activeSection = ref<NavSectionId>('hero');
let navClickLockUntil = 0;
let navSyncTimer: number | null = null;

function resolveSectionFromHref(href: string): NavSectionId | null {
  if (href === '#' || href === '#hero') return 'hero';
  if (href === '#pilar' || href === '#layanan') return 'pilar';
  if (href === '#katalog') return 'katalog';
  if (href === '#kontak') return 'kontak';
  return null;
}

function clearNavClickLock() {
  navClickLockUntil = 0;
}

function updateActiveSection(force = false) {
  if (!force && performance.now() < navClickLockUntil) return;

  const triggerY = 140;
  const scrollBottom = window.scrollY + window.innerHeight;
  const docHeight = document.documentElement.scrollHeight;

  const kontakEl = document.getElementById('kontak');
  if (
    (kontakEl && kontakEl.getBoundingClientRect().top <= triggerY) ||
    (docHeight > window.innerHeight && scrollBottom >= docHeight - 24)
  ) {
    activeSection.value = 'kontak';
    return;
  }

  const katalogEl = document.getElementById('katalog');
  if (katalogEl && katalogEl.getBoundingClientRect().top <= triggerY) {
    activeSection.value = 'katalog';
    return;
  }

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const trackEl = document.getElementById('hero-pin-track');
  if (trackEl && !prefersReduced && !trackEl.classList.contains('is-intro-done')) {
    const scrollable = Math.max(0, trackEl.offsetHeight - window.innerHeight);
    if (scrollable > 0) {
      const progress = (window.scrollY - trackEl.offsetTop) / scrollable;
      activeSection.value = progress >= 0.85 ? 'pilar' : 'hero';
      return;
    }
  }

  const pilarEl = document.getElementById('pilar');
  if (pilarEl && pilarEl.getBoundingClientRect().top <= triggerY) {
    activeSection.value = 'pilar';
    return;
  }

  activeSection.value = 'hero';
}

const inquiryForm = useForm({
  name: '',
  agency_name: '',
  email: '',
  phone: '',
  service_needed: 'Pengadaan Perangkat Keras LKPP',
  message: '',
});

function sendInquiry() {
  inquiryForm.post(route('inquiry.store'), {
    preserveScroll: true,
    onSuccess: () => {
      inquiryForm.reset();
      selectedQuickCats.value = [];
      inquirySent.value = true;
    },
  });
}

function scrollToSection(href: string) {
  if (!href.startsWith('#')) return;
  mobileMenuOpen.value = false;

  const targetSection = resolveSectionFromHref(href);
  if (targetSection) {
    activeSection.value = targetSection;
    navClickLockUntil = performance.now() + 750;
    if (navSyncTimer !== null) {
      window.clearTimeout(navSyncTimer);
    }
    navSyncTimer = window.setTimeout(() => updateActiveSection(true), 800);
  }

  if (href === '#' || href === '#hero') {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const trackEl = document.getElementById('hero-pin-track');
  if (href === '#pilar' || href === '#layanan') {
    if (trackEl && !prefersReduced && !trackEl.classList.contains('is-intro-done')) {
      const settledY = trackEl.offsetTop + Math.max(0, trackEl.offsetHeight - window.innerHeight);
      window.scrollTo({ top: settledY, behavior: 'smooth' });
      return;
    }
    const pilarEl = document.getElementById('pilar');
    if (pilarEl) {
      const top = pilarEl.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({ top, behavior: 'smooth' });
      return;
    }
  }

  if (trackEl && !trackEl.classList.contains('is-intro-done')) {
    window.dispatchEvent(new CustomEvent('mercury:complete-intro'));
  }

  const targetEl = document.querySelector(href);
  if (targetEl) {
    const headerOffset = 70;
    const top = targetEl.getBoundingClientRect().top + window.scrollY - headerOffset;
    window.scrollTo({ top, behavior: 'smooth' });
  }
}

function onWindowScroll() {
  isHeaderScrolled.value = window.scrollY > 40;
  updateActiveSection();
}

function onHashChange() {
  updateActiveSection(true);
}

function onDocumentClick(e: MouseEvent) {
  const target = e.target as HTMLElement | null;
  const anchor = target?.closest('a[href^="#"]') as HTMLAnchorElement | null;
  if (!anchor) return;
  const href = anchor.getAttribute('href');
  if (!href) return;
  e.preventDefault();
  scrollToSection(href);
}

function onKeyDown(e: KeyboardEvent) {
  if (e.key === 'Escape') {
    mobileMenuOpen.value = false;
  }
}

onMounted(() => {
  onWindowScroll();
  window.requestAnimationFrame(() => updateActiveSection(true));
  window.addEventListener('scroll', onWindowScroll, { passive: true });
  window.addEventListener('resize', onWindowScroll, { passive: true });
  window.addEventListener('hashchange', onHashChange);
  window.addEventListener('wheel', clearNavClickLock, { passive: true });
  window.addEventListener('touchstart', clearNavClickLock, { passive: true });
  window.addEventListener('keydown', onKeyDown);
  document.addEventListener('click', onDocumentClick);

  const params = new URLSearchParams(window.location.search);
  const produk = params.get('produk')?.trim();
  if (produk) {
    inquiryForm.message = `Mohon informasi penawaran harga dan ketersediaan untuk: ${produk}`;
    isMessagePrefilled.value = true;
    prefillTimer = window.setTimeout(() => {
      isMessagePrefilled.value = false;
    }, 1500);
  }
  const initialHash = window.location.hash;
  if (
    initialHash === '#katalog' ||
    initialHash === '#artikel' ||
    initialHash === '#kontak' ||
    initialHash === '#pilar' ||
    initialHash === '#layanan'
  ) {
    window.setTimeout(() => scrollToSection(initialHash), 80);
  }
});

onBeforeUnmount(() => {
  if (navSyncTimer !== null) {
    window.clearTimeout(navSyncTimer);
    navSyncTimer = null;
  }
  if (prefillTimer !== null) {
    window.clearTimeout(prefillTimer);
    prefillTimer = null;
  }
  if (emailCopyTimer !== null) {
    window.clearTimeout(emailCopyTimer);
    emailCopyTimer = null;
  }
  window.removeEventListener('scroll', onWindowScroll);
  window.removeEventListener('resize', onWindowScroll);
  window.removeEventListener('hashchange', onHashChange);
  window.removeEventListener('wheel', clearNavClickLock);
  window.removeEventListener('touchstart', clearNavClickLock);
  window.removeEventListener('keydown', onKeyDown);
  document.removeEventListener('click', onDocumentClick);
});
</script>

<template>
  <div class="mercury-page-shell min-h-screen font-sans antialiased selection:bg-[#5266eb] selection:text-white">
    <Head title="PT Agung Wijaya Nitya - Penyedia Resmi Katalog Elektronik LKPP" />

    <!-- Fixed Mercury Header (Transitions seamlessly Onyx -> Alabaster via --light-t) -->
    <header
      id="site-header"
      :class="['site-header', { 'is-scrolled': isHeaderScrolled }]"
    >
      <div class="site-header-inner">
        <a href="#hero" class="brand-wrap">
          <img
            src="/images/logo-awn-transparent.png"
            alt="Logo PT Agung Wijaya Nitya"
            width="34"
            height="34"
            class="brand-logo"
          />
          <div class="brand-copy">
            <span class="brand-title">{{ s('company_name', 'PT Agung Wijaya Nitya').replace(/^PT\s+/i, '') }}</span>
            <span class="brand-sub">{{ s('company_tagline', 'PROCUREMENT PARTNER · BADUNG, BALI') }}</span>
          </div>
        </a>

        <nav class="header-nav" aria-label="Menu Utama">
          <a
            v-for="item in navItems"
            :key="item.id"
            :href="item.href"
            :class="['nav-link', { 'is-active': activeSection === item.id }]"
            :aria-current="activeSection === item.id ? 'page' : undefined"
          >
            {{ item.label }}
          </a>
        </nav>

        <div class="header-actions">
          <a href="#kontak" class="btn-header-quote">
            <span>Minta Penawaran</span>
          </a>
          <button
            type="button"
            class="mobile-menu-toggle"
            :aria-expanded="mobileMenuOpen"
            aria-controls="mobile-nav-menu"
            @click="mobileMenuOpen = !mobileMenuOpen"
          >
            {{ mobileMenuOpen ? 'Tutup' : 'Menu' }}
          </button>
        </div>
      </div>

      <Transition name="mobile-drawer">
        <nav
          v-if="mobileMenuOpen"
          id="mobile-nav-menu"
          class="mobile-nav-panel"
          aria-label="Menu Utama Mobile"
        >
          <a
            v-for="item in navItems"
            :key="item.id"
            :href="item.href"
            :class="['mobile-nav-link', { 'is-active': activeSection === item.id }]"
            :aria-current="activeSection === item.id ? 'page' : undefined"
          >
            {{ item.label }}
          </a>
        </nav>
      </Transition>
    </header>

    <!-- Mercury Scroll-Scrubbed Canvas Video Hero + Pixel-Locked #pilar Laptop Portal -->
    <MercuryHero :site-settings="siteSettings" />

    <!-- Main Content Flow directly below #pilar on seamless Alabaster #f4f4f6 -->
    <main id="main-content" ref="mainContentRef" class="bg-[#f4f4f6] text-[#171721]">
      <!-- 3D Slider Section (Dynamically powered by Laravel Database) -->
      <section id="katalog" class="py-16 sm:py-24 bg-[#f4f4f6] border-b border-slate-900/10">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-4 sm:mb-6">
            <div class="max-w-3xl space-y-3">
              <span data-reveal class="inline-block text-xs font-semibold text-[#3f52d6] uppercase tracking-wider">
                {{ s('katalog_eyebrow', 'KATALOG RESMI LKPP · 16 KATEGORI BARANG INTI') }}
              </span>
              <h2 data-reveal="mask" data-reveal-delay="55" class="text-2xl sm:text-4xl font-semibold text-[#171721] tracking-tight">
                {{ s('katalog_title', 'Katalog Barang Inti & Jenis-Jenisnya.') }}
              </h2>
              <p data-reveal data-reveal-delay="100" class="text-sm sm:text-base text-[#4a4a58]">
                {{ s('katalog_subhead', '16 kategori barang inti resmi terdaftar pada etalase INAPROC LKPP. Klik kartu kategori mana saja untuk langsung membuka halaman daftar produk, spesifikasi teknis, dan tautan pembelian.') }}
              </p>
            </div>

            <div data-reveal data-reveal-delay="130" class="flex flex-wrap items-center gap-3 self-start md:self-auto">
              <Link
                href="/katalog"
                class="inline-flex items-center px-5 py-2.5 rounded-full bg-[#171721] text-white text-xs font-semibold hover:bg-slate-800 transition-colors"
              >
                Lihat Semua Katalog
              </Link>
              <a
                :href="s('inaproc_url', 'https://katalog.inaproc.id/agung-wijaya-nitya')"
                target="_blank"
                rel="noopener noreferrer"
                class="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-[#171721]/25 text-xs font-semibold text-[#171721] hover:bg-[#171721] hover:text-white transition-colors"
              >
                <span>Buka Etalase INAPROC Resmi</span>
                <svg aria-hidden="true" class="w-3.5 h-3.5 shrink-0" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M5 11L11 5M6 5h5v5" /></svg>
              </a>
            </div>
          </div>
        </div>

        <Slider3D :categories="categories" />
      </section>

      <!-- Articles Section (Populated from CMS Posts) -->
      <section
        v-if="latestPosts && latestPosts.length > 0"
        id="artikel"
        class="py-14 sm:py-20 bg-[#f4f4f6] border-b border-slate-900/10"
      >
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <span data-reveal class="inline-block text-xs font-semibold text-[#3f52d6] uppercase tracking-wider">
                INFORMASI &amp; PANDUAN PENGADAAN
              </span>
              <h2 data-reveal="mask" data-reveal-delay="55" class="text-2xl sm:text-3xl font-semibold text-[#171721] tracking-tight mt-1">
                Artikel &amp; Pembaruan Katalog
              </h2>
            </div>

            <Link
              data-reveal
              data-reveal-delay="90"
              href="/artikel"
              class="group inline-flex items-center gap-1.5 text-xs font-semibold text-[#3f52d6] hover:underline"
            >
              <span>Lihat Semua Artikel</span>
              <span aria-hidden="true" class="inline-block transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transform-none">&rarr;</span>
            </Link>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Link
              v-for="(post, idx) in latestPosts"
              :key="post.id"
              :href="`/artikel/${post.slug}`"
              data-reveal="scale"
              :data-reveal-delay="idx * 70"
              class="tilt-surface group bg-white rounded-2xl border border-slate-200 overflow-hidden hover:border-[#3f52d6] hover:shadow-[0_12px_28px_-16px_rgba(23,23,33,0.14)] transition-all duration-200 flex flex-col justify-between"
              @pointermove="tilt.onPointerMove"
              @pointerleave="tilt.onPointerLeave"
            >
              <div>
                <div v-if="post.cover_image" class="aspect-[16/9] bg-slate-100 overflow-hidden border-b border-slate-100">
                  <img
                    :src="post.cover_image"
                    :alt="post.title"
                    class="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transform-none"
                    loading="lazy"
                  />
                </div>
                <div class="p-5 space-y-2">
                  <div class="flex items-center justify-between text-[11px] font-semibold">
                    <span class="text-[#3f52d6] uppercase tracking-wider">{{ post.category }}</span>
                    <span v-if="post.published_at" class="text-slate-400">{{ formatPostDate(post.published_at) }}</span>
                  </div>
                  <h3 class="font-semibold text-[#171721] text-base leading-snug group-hover:text-[#3f52d6] transition-colors">
                    {{ post.title }}
                  </h3>
                  <p v-if="post.excerpt" class="text-xs text-[#4a4a58] line-clamp-3 leading-relaxed">
                    {{ post.excerpt }}
                  </p>
                </div>
              </div>
              <div class="px-5 pb-4 text-xs font-semibold text-[#3f52d6]">
                <span class="inline-flex items-center gap-1 group-hover:translate-x-1 transition-transform duration-200 motion-reduce:transform-none">
                  Baca selengkapnya &rarr;
                </span>
              </div>
            </Link>
          </div>
        </div>
      </section>

      <!-- Contact & Inquiry Form Section -->
      <section id="kontak" class="py-16 sm:py-24 bg-[#f4f4f6] border-b border-slate-900/10">
        <div class="max-w-4xl mx-auto px-4 sm:px-6">
          <div class="text-center space-y-3 mb-10">
            <span data-reveal class="inline-block text-xs font-semibold text-[#3f52d6] uppercase tracking-wider">
              {{ s('kontak_eyebrow', 'Layanan Konsultasi & Pengadaan') }}
            </span>
            <h2 data-reveal="mask" data-reveal-delay="55" class="text-2xl sm:text-4xl font-semibold text-[#171721] tracking-tight">
              {{ s('kontak_title', 'Ajukan Permintaan Pengadaan Resmi') }}
            </h2>
            <p data-reveal data-reveal-delay="100" class="text-sm text-[#4a4a58]">
              {{ s('kontak_subhead', 'Kirimkan rincian kebutuhan instansi Anda atau hubungi kami langsung melalui email resmi.') }}
            </p>
            <div data-reveal data-reveal-delay="120" class="flex flex-wrap items-center justify-center gap-2.5 pt-1">
              <a
                :href="`mailto:${contactEmail}`"
                class="inline-flex items-center min-h-[38px] px-4 rounded-full bg-white border border-slate-200 text-xs font-semibold text-[#171721] hover:border-[#3f52d6] hover:text-[#3f52d6] transition-colors"
              >
                {{ contactEmail }}
              </a>
              <button
                type="button"
                @click="copyContactEmail"
                class="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 rounded-full bg-white border border-slate-200 text-xs font-semibold text-[#4a4a58] hover:border-[#3f52d6] hover:text-[#3f52d6] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#3f52d6]"
              >
                <svg v-if="emailCopied" aria-hidden="true" class="w-3.5 h-3.5 text-emerald-600" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8.5l3 3 7-7" /></svg>
                <span>{{ emailCopied ? 'Email disalin' : 'Salin email' }}</span>
              </button>
            </div>
          </div>

          <div data-reveal="scale" data-reveal-delay="90" class="bg-white rounded-3xl border border-slate-200 shadow-xl p-6 sm:p-10">
            <Transition name="banner-reveal">
              <div
                v-if="inquirySent"
                role="status"
                class="mb-6 rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-800 flex items-center gap-3"
              >
                <svg
                  aria-hidden="true"
                  class="w-5 h-5 shrink-0 text-emerald-600"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2.25"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <path class="check-draw" d="M4 12.5l5 5 11-11" />
                </svg>
                <span>Permintaan pengadaan Anda berhasil dikirim. Tim kami akan segera menindaklanjuti.</span>
              </div>
            </Transition>

            <form @submit.prevent="sendInquiry" class="space-y-6">
              <!-- Interactive Service Scope Selector -->
              <div class="space-y-2">
                <span class="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Fokus Kebutuhan
                </span>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    v-for="option in serviceOptions"
                    :key="option"
                    type="button"
                    :aria-pressed="inquiryForm.service_needed === option"
                    @click="inquiryForm.service_needed = option"
                    :class="[
                      'min-h-[44px] px-4 py-2.5 rounded-xl border text-left text-xs font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5266eb]',
                      inquiryForm.service_needed === option
                        ? 'bg-[#5266eb] text-white border-[#5266eb]'
                        : 'bg-slate-50 text-[#171721] border-slate-200 hover:border-[#5266eb]/50',
                    ]"
                  >
                    {{ option }}
                  </button>
                </div>
                <p v-if="inquiryForm.errors.service_needed" class="text-xs text-[#B42318]">
                  {{ inquiryForm.errors.service_needed }}
                </p>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label for="inq-name" class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Nama Lengkap *
                  </label>
                  <input
                    id="inq-name"
                    v-model="inquiryForm.name"
                    type="text"
                    required
                    placeholder="Nama Penanggung Jawab"
                    class="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-[#171721] transition-colors focus:border-[#5266eb] focus:ring-1 focus:ring-[#5266eb]"
                  />
                  <p v-if="inquiryForm.errors.name" class="mt-1 text-xs text-[#B42318]">
                    {{ inquiryForm.errors.name }}
                  </p>
                </div>

                <div>
                  <label for="inq-agency" class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Instansi / Perusahaan *
                  </label>
                  <input
                    id="inq-agency"
                    v-model="inquiryForm.agency_name"
                    type="text"
                    required
                    placeholder="Nama Dinas / Lembaga / PT"
                    class="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-[#171721] transition-colors focus:border-[#5266eb] focus:ring-1 focus:ring-[#5266eb]"
                  />
                  <p v-if="inquiryForm.errors.agency_name" class="mt-1 text-xs text-[#B42318]">
                    {{ inquiryForm.errors.agency_name }}
                  </p>
                </div>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label for="inq-email" class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Email Kantor *
                  </label>
                  <input
                    id="inq-email"
                    v-model="inquiryForm.email"
                    type="email"
                    required
                    placeholder="nama@instansi.go.id"
                    class="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-[#171721] transition-colors focus:border-[#5266eb] focus:ring-1 focus:ring-[#5266eb]"
                  />
                  <p v-if="inquiryForm.errors.email" class="mt-1 text-xs text-[#B42318]">
                    {{ inquiryForm.errors.email }}
                  </p>
                </div>

                <div>
                  <label for="inq-phone" class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Nomor WhatsApp / Telepon *
                  </label>
                  <input
                    id="inq-phone"
                    v-model="inquiryForm.phone"
                    type="tel"
                    required
                    placeholder="0812xxxxxxxx"
                    class="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-[#171721] transition-colors focus:border-[#5266eb] focus:ring-1 focus:ring-[#5266eb]"
                  />
                  <p v-if="inquiryForm.errors.phone" class="mt-1 text-xs text-[#B42318]">
                    {{ inquiryForm.errors.phone }}
                  </p>
                </div>
              </div>

              <div class="space-y-2.5">
                <label for="inq-message" class="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Rincian Kebutuhan &amp; Spesifikasi Barang *
                </label>

                <!-- Quick Category Insert Chips -->
                <div v-if="quickCategoryOptions.length > 0" class="flex flex-wrap gap-1.5" aria-label="Pilih cepat kategori">
                  <button
                    v-for="catLabel in quickCategoryOptions"
                    :key="catLabel"
                    type="button"
                    :aria-pressed="selectedQuickCats.includes(catLabel)"
                    @click="toggleQuickCategory(catLabel)"
                    :class="[
                      'min-h-[32px] px-3 rounded-full border text-[11px] font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#5266eb]',
                      selectedQuickCats.includes(catLabel)
                        ? 'bg-[#171721] text-white border-[#171721]'
                        : 'bg-slate-50 text-[#4a4a58] border-slate-200 hover:border-[#171721] hover:text-[#171721]',
                    ]"
                  >
                    {{ selectedQuickCats.includes(catLabel) ? '✓ ' : '+ ' }}{{ catLabel }}
                  </button>
                </div>

                <textarea
                  id="inq-message"
                  v-model="inquiryForm.message"
                  rows="4"
                  maxlength="3000"
                  required
                  placeholder="Tuliskan estimasi jumlah unit, kategori barang yang dicari, atau jadwal pengadaan..."
                  :class="[
                    'w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-[#171721] transition-colors focus:border-[#5266eb] focus:ring-1 focus:ring-[#5266eb]',
                    { 'field-prefill-highlight': isMessagePrefilled },
                  ]"
                ></textarea>

                <div class="flex items-center justify-between text-[11px] gap-2">
                  <span v-if="inquiryForm.errors.message" class="text-[#B42318]">
                    {{ inquiryForm.errors.message }}
                  </span>
                  <span v-else class="text-slate-500">
                    Tip: klik chip kategori di atas untuk memasukkan ke pesan secara otomatis.
                  </span>
                  <span class="text-slate-500 tabular-nums shrink-0">
                    {{ inquiryForm.message.length }} / 3000
                  </span>
                </div>
              </div>

              <button
                type="submit"
                :disabled="inquiryForm.processing"
                class="w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-xl bg-[#5266eb] hover:bg-[#4256dc] text-white font-bold text-sm shadow-md transition-colors disabled:opacity-70"
              >
                <svg
                  v-if="inquiryForm.processing"
                  aria-hidden="true"
                  class="w-4 h-4 animate-spin motion-reduce:hidden"
                  viewBox="0 0 24 24"
                  fill="none"
                >
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="3" />
                  <path class="opacity-90" fill="currentColor" d="M4 12a8 8 0 018-8v3a5 5 0 00-5 5H4z" />
                </svg>
                <span>{{ inquiryForm.processing ? 'Mengirim Permintaan...' : 'Kirim Permintaan Pengadaan' }}</span>
              </button>
            </form>
          </div>
        </div>
      </section>
    </main>

    <!-- Onyx Footer -->
    <footer class="bg-[#171721] text-[#c3c3cc] py-12 border-t border-white/10 text-xs">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-left">
        <div>
          <div class="font-semibold text-[#ededf3] text-sm">{{ s('company_name', 'PT Agung Wijaya Nitya') }}</div>
          <p class="mt-1">
            {{ s('company_address', 'Kabupaten Badung, Bali') }} · Penyedia Aktif UMKK · Katalog Elektronik Resmi INAPROC LKPP
          </p>
        </div>
        <div class="flex flex-wrap items-center justify-center gap-4 text-[#a0a0ad]">
          <Link href="/artikel" class="hover:text-white transition-colors">Artikel</Link>
          <span>·</span>
          <a href="/admin" class="hover:text-white transition-colors">Admin CMS</a>
          <span>·</span>
          <span>&copy; {{ new Date().getFullYear() }} {{ s('company_name', 'PT Agung Wijaya Nitya') }}.</span>
        </div>
      </div>
    </footer>
  </div>
</template>

<style scoped>
.mercury-page-shell {
  background: #171721;
  color: #ededf3;
  overflow-anchor: none;
}

.site-header {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 70px;
  z-index: 45;
  background: color-mix(
    in srgb,
    rgba(244, 244, 246, 0.88) calc(var(--light-t, 0) * 100%),
    rgba(23, 23, 33, 0.25)
  );
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  border-bottom: 1px solid
    color-mix(
      in srgb,
      rgba(23, 23, 33, 0.1) calc(var(--light-t, 0) * 100%),
      rgba(255, 255, 255, 0.08)
    );
  transition: background-color 0.2s ease, border-color 0.2s ease;
}

.site-header.is-scrolled {
  background: color-mix(
    in srgb,
    rgba(244, 244, 246, 0.94) calc(var(--light-t, 0) * 100%),
    rgba(23, 23, 33, 0.86)
  );
}

.site-header-inner {
  max-width: 1320px;
  height: 100%;
  margin: 0 auto;
  padding: 0 clamp(1rem, 3.5vw, 3rem);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
}

.brand-wrap {
  display: inline-flex;
  align-items: center;
  gap: 0.75rem;
  text-decoration: none;
}

.brand-logo {
  width: 34px;
  height: 34px;
  border-radius: 8px;
  object-fit: contain;
  background: #171721;
  padding: 2px;
}

.brand-copy {
  display: flex;
  flex-direction: column;
  line-height: 1.15;
}

.brand-title {
  font-size: 0.9375rem;
  font-weight: 600;
  color: color-mix(in srgb, #171721 calc(var(--light-t, 0) * 100%), #ededf3);
}

.brand-sub {
  font-size: 0.625rem;
  font-weight: 500;
  letter-spacing: 0.05em;
  color: color-mix(in srgb, #4a4a58 calc(var(--light-t, 0) * 100%), #c3c3cc);
}

.header-nav {
  display: flex;
  align-items: center;
  gap: 1.75rem;
}

.nav-link {
  position: relative;
  padding: 0.25rem 0;
  font-size: 0.875rem;
  font-weight: 500;
  text-decoration: none;
  color: color-mix(in srgb, #171721 calc(var(--light-t, 0) * 100%), #ededf3);
  opacity: 0.74;
  transition: opacity 0.2s ease;
}

.nav-link::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  bottom: -2px;
  height: 2px;
  border-radius: 999px;
  background: color-mix(in srgb, #3f52d6 calc(var(--light-t, 0) * 100%), #8192ff);
  transform: scaleX(0);
  transform-origin: center;
  transition: transform 0.2s ease;
}

.nav-link:hover {
  opacity: 1;
}

.nav-link.is-active {
  font-weight: 600;
  opacity: 1;
}

.nav-link.is-active::after {
  transform: scaleX(1);
}

.nav-link:focus-visible,
.btn-header-quote:focus-visible,
.mobile-menu-toggle:focus-visible,
.mobile-nav-link:focus-visible {
  outline: 2px solid #5266eb;
  outline-offset: 3px;
  border-radius: 6px;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.btn-header-quote {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0.55rem 1.2rem;
  border-radius: 999px;
  background: #5266eb;
  color: #ffffff;
  font-size: 0.8125rem;
  font-weight: 600;
  text-decoration: none;
  transition: background 0.2s ease;
  white-space: nowrap;
}

.btn-header-quote:hover {
  background: #4256dc;
}

.mobile-menu-toggle {
  display: none;
}

.mobile-nav-panel {
  display: none;
}

@media (max-width: 760px) {
  .header-nav {
    display: none;
  }
  .brand-sub {
    display: none;
  }
  .mobile-menu-toggle {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-height: 44px;
    min-width: 44px;
    padding: 0 0.85rem;
    border-radius: 999px;
    font-size: 0.8125rem;
    font-weight: 600;
    cursor: pointer;
    color: color-mix(in srgb, #171721 calc(var(--light-t, 0) * 100%), #ededf3);
    border: 1px solid
      color-mix(
        in srgb,
        rgba(23, 23, 33, 0.22) calc(var(--light-t, 0) * 100%),
        rgba(255, 255, 255, 0.22)
      );
    background: color-mix(
      in srgb,
      rgba(23, 23, 33, 0.05) calc(var(--light-t, 0) * 100%),
      rgba(255, 255, 255, 0.08)
    );
  }
  .mobile-nav-panel {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
    padding: 0.75rem clamp(1rem, 3.5vw, 3rem) 1rem;
    background: color-mix(in srgb, #f4f4f6 calc(var(--light-t, 0) * 100%), #171721);
    border-bottom: 1px solid
      color-mix(
        in srgb,
        rgba(23, 23, 33, 0.1) calc(var(--light-t, 0) * 100%),
        rgba(255, 255, 255, 0.08)
      );
  }
  .mobile-nav-link {
    display: flex;
    align-items: center;
    min-height: 44px;
    padding: 0 0.75rem;
    border-radius: 10px;
    font-size: 0.9375rem;
    font-weight: 500;
    text-decoration: none;
    color: color-mix(in srgb, #171721 calc(var(--light-t, 0) * 100%), #ededf3);
  }
  .mobile-nav-link.is-active {
    font-weight: 600;
    border-left: 3px solid color-mix(in srgb, #3f52d6 calc(var(--light-t, 0) * 100%), #8192ff);
    background: color-mix(
      in srgb,
      rgba(23, 23, 33, 0.08) calc(var(--light-t, 0) * 100%),
      rgba(255, 255, 255, 0.1)
    );
  }
}

@media (max-width: 420px) {
  .btn-header-quote {
    padding: 0.5rem 0.9rem;
    font-size: 0.75rem;
  }
}
</style>
