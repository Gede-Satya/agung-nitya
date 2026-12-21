<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { Head, Link, useForm } from '@inertiajs/vue3';
import MercuryHero from '@/Components/MercuryHero.vue';
import AlurPengadaan from '@/Components/AlurPengadaan.vue';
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
const isHeroAnimating = ref(false);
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
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const trackEl = document.getElementById('hero-pin-track');

  if (trackEl && !prefersReduced && !trackEl.classList.contains('is-intro-done')) {
    const scrollable = Math.max(0, trackEl.offsetHeight - window.innerHeight);
    const progress = scrollable > 0 ? (window.scrollY - trackEl.offsetTop) / scrollable : 0;
    isHeroAnimating.value = !mobileMenuOpen.value && progress > 0.02 && progress < 0.94;
    isHeaderScrolled.value = progress >= 0.94;
  } else {
    isHeroAnimating.value = false;
    isHeaderScrolled.value = window.scrollY > 40;
  }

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
  window.addEventListener('mercury:intro-done', onWindowScroll);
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
  window.removeEventListener('mercury:intro-done', onWindowScroll);
  document.removeEventListener('click', onDocumentClick);
});
</script>

<template>
  <div class="mercury-page-shell min-h-screen font-sans antialiased selection:bg-[var(--brand-primary)] selection:text-white">
    <Head title="PT Agung Wijaya Nitya - Penyedia Resmi Katalog Elektronik LKPP" />

    <!-- Fixed Mercury Header (Transitions seamlessly Onyx -> Alabaster via --light-t) -->
    <header
      id="site-header"
      :class="['site-header', { 'is-scrolled': isHeaderScrolled || mobileMenuOpen, 'is-hidden-during-hero': isHeroAnimating }]"
      :aria-hidden="isHeroAnimating ? 'true' : undefined"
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
            :aria-label="mobileMenuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'"
            aria-controls="mobile-nav-menu"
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

    <!-- Main Content Flow directly below #pilar -->
    <main id="main-content" ref="mainContentRef" class="bg-[var(--landing-artikel-bg)] text-[var(--landing-text-primary)]">
      <!-- Alur Pengadaan (4 stages with sticky wipe photo on desktop) -->
      <AlurPengadaan />

      <!-- 3D Slider Section (Dynamically powered by Laravel Database) -->
      <section id="katalog" class="py-16 sm:py-24 bg-[var(--landing-katalog-bg)] text-[var(--landing-katalog-text)] border-b border-[var(--landing-border-dark)]">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-4 sm:mb-6">
            <div class="max-w-3xl space-y-3">
              <span data-reveal class="inline-block text-xs font-semibold text-[var(--landing-katalog-text-muted)] uppercase tracking-wider">
                {{ s('katalog_eyebrow', 'KATALOG RESMI LKPP · 16 KATEGORI BARANG INTI') }}
              </span>
              <h2 data-reveal="mask" data-reveal-delay="55" class="text-2xl sm:text-4xl font-semibold text-[var(--landing-katalog-text)] tracking-tight">
                {{ s('katalog_title', 'Katalog Barang Inti & Jenis-Jenisnya.') }}
              </h2>
              <p data-reveal data-reveal-delay="100" class="text-sm sm:text-base text-[var(--landing-katalog-text)]">
                {{ s('katalog_subhead', '16 kategori barang inti resmi terdaftar pada etalase INAPROC LKPP. Klik kartu kategori mana saja untuk langsung membuka halaman daftar produk, spesifikasi teknis, dan tautan pembelian.') }}
              </p>
            </div>

            <div data-reveal data-reveal-delay="130" class="flex flex-wrap items-center gap-3 self-start md:self-auto">
              <Link
                href="/katalog"
                class="inline-flex items-center min-h-[44px] px-5 py-2.5 rounded-full bg-[var(--landing-surface)] text-[var(--landing-katalog-bg)] text-xs font-semibold hover:bg-[var(--landing-pilar-bg)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--landing-katalog-text)] transition-colors"
              >
                Lihat Semua Katalog
              </Link>
              <a
                :href="s('inaproc_url', 'https://katalog.inaproc.id/agung-wijaya-nitya')"
                target="_blank"
                rel="noopener noreferrer"
                class="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-full bg-transparent border border-[var(--landing-katalog-text)] text-xs font-semibold text-[var(--landing-katalog-text)] hover:bg-[var(--landing-surface)] hover:text-[var(--landing-katalog-bg)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--landing-katalog-text)] transition-colors"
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
        class="py-14 sm:py-20 bg-[var(--landing-artikel-bg)] border-b border-[var(--landing-border-subtle)]"
      >
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <span data-reveal class="inline-block text-xs font-semibold text-[var(--brand-primary)] uppercase tracking-wider">
                INFORMASI &amp; PANDUAN PENGADAAN
              </span>
              <h2 data-reveal="mask" data-reveal-delay="55" class="text-2xl sm:text-3xl font-semibold text-[var(--landing-text-primary)] tracking-tight mt-1">
                Artikel &amp; Pembaruan Katalog
              </h2>
            </div>

            <Link
              data-reveal
              data-reveal-delay="90"
              href="/artikel"
              class="group inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--brand-primary)] hover:text-[var(--brand-primary-hover)] hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-primary)] rounded"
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
              class="tilt-surface group bg-[var(--landing-surface)] rounded-2xl border border-[var(--landing-border-subtle)] overflow-hidden hover:border-[var(--brand-primary)] hover:shadow-[0_12px_28px_-16px_rgba(23,23,33,0.14)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-primary)] transition-all duration-200 flex flex-col justify-between"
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
                    <span class="text-[var(--brand-primary)] uppercase tracking-wider">{{ post.category }}</span>
                    <span v-if="post.published_at" class="text-[var(--landing-text-secondary)]">{{ formatPostDate(post.published_at) }}</span>
                  </div>
                  <h3 class="font-semibold text-[var(--landing-text-primary)] text-base leading-snug group-hover:text-[var(--brand-primary)] transition-colors">
                    {{ post.title }}
                  </h3>
                  <p v-if="post.excerpt" class="text-xs text-[var(--landing-text-secondary)] line-clamp-3 leading-relaxed">
                    {{ post.excerpt }}
                  </p>
                </div>
              </div>
              <div class="px-5 pb-4 text-xs font-semibold text-[var(--brand-primary)] group-hover:text-[var(--brand-primary-hover)]">
                <span class="inline-flex items-center gap-1 group-hover:translate-x-1 transition-transform duration-200 motion-reduce:transform-none">
                  Baca selengkapnya &rarr;
                </span>
              </div>
            </Link>
          </div>
        </div>
      </section>

      <!-- Contact & Inquiry Form Section -->
      <section id="kontak" class="py-16 sm:py-24 bg-[var(--landing-kontak-bg)] border-b border-[var(--landing-border-subtle)]">
        <div class="max-w-4xl mx-auto px-4 sm:px-6">
          <div class="text-center space-y-3 mb-10">
            <span data-reveal class="inline-block text-xs font-semibold text-[var(--brand-primary)] uppercase tracking-wider">
              {{ s('kontak_eyebrow', 'Layanan Konsultasi & Pengadaan') }}
            </span>
            <h2 data-reveal="mask" data-reveal-delay="55" class="text-2xl sm:text-4xl font-semibold text-[var(--landing-text-primary)] tracking-tight">
              {{ s('kontak_title', 'Ajukan Permintaan Pengadaan Resmi') }}
            </h2>
            <p data-reveal data-reveal-delay="100" class="text-sm text-[var(--landing-text-secondary)]">
              {{ s('kontak_subhead', 'Kirimkan rincian kebutuhan instansi Anda atau hubungi kami langsung melalui email resmi.') }}
            </p>
            <div data-reveal data-reveal-delay="120" class="flex flex-wrap items-center justify-center gap-2.5 pt-1">
              <a
                :href="`mailto:${contactEmail}`"
                class="inline-flex items-center min-h-[38px] px-4 rounded-full bg-[var(--landing-surface)] border border-[var(--landing-border-subtle)] text-xs font-semibold text-[var(--landing-text-primary)] hover:border-[var(--brand-primary)] hover:text-[var(--brand-primary)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-primary)] transition-colors"
              >
                {{ contactEmail }}
              </a>
              <button
                type="button"
                @click="copyContactEmail"
                class="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 rounded-full bg-[var(--landing-surface)] border border-[var(--landing-border-subtle)] text-xs font-semibold text-[var(--landing-text-secondary)] hover:border-[var(--brand-primary)] hover:text-[var(--brand-primary)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-primary)] transition-colors"
              >
                <svg v-if="emailCopied" aria-hidden="true" class="w-3.5 h-3.5 text-emerald-600" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8.5l3 3 7-7" /></svg>
                <span>{{ emailCopied ? 'Email disalin' : 'Salin email' }}</span>
              </button>
            </div>
          </div>

          <div data-reveal="scale" data-reveal-delay="90" class="bg-[var(--landing-surface)] rounded-3xl border border-[var(--landing-border-subtle)] shadow-xl p-6 sm:p-10">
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
                      'min-h-[44px] px-4 py-2.5 rounded-xl border text-left text-xs font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-primary)]',
                      inquiryForm.service_needed === option
                        ? 'bg-[var(--brand-primary)] text-[var(--landing-surface)] border-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] hover:border-[var(--brand-primary-hover)]'
                        : 'bg-slate-50 text-[var(--landing-text-primary)] border-slate-200 hover:border-[var(--brand-primary)] hover:text-[var(--brand-primary)]',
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
                    class="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-[var(--landing-text-primary)] transition-colors focus:border-[var(--brand-primary)] focus:ring-1 focus:ring-[var(--brand-primary)]"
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
                    class="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-[var(--landing-text-primary)] transition-colors focus:border-[var(--brand-primary)] focus:ring-1 focus:ring-[var(--brand-primary)]"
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
                    class="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-[var(--landing-text-primary)] transition-colors focus:border-[var(--brand-primary)] focus:ring-1 focus:ring-[var(--brand-primary)]"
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
                    class="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-[var(--landing-text-primary)] transition-colors focus:border-[var(--brand-primary)] focus:ring-1 focus:ring-[var(--brand-primary)]"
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
                      'min-h-[32px] px-3 rounded-full border text-[11px] font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-primary)]',
                      selectedQuickCats.includes(catLabel)
                        ? 'bg-[var(--brand-primary)] text-[var(--landing-surface)] border-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] hover:border-[var(--brand-primary-hover)]'
                        : 'bg-slate-50 text-[var(--landing-text-secondary)] border-slate-200 hover:border-[var(--brand-primary)] hover:text-[var(--brand-primary)]',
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
                    'w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-[var(--landing-text-primary)] transition-colors focus:border-[var(--brand-primary)] focus:ring-1 focus:ring-[var(--brand-primary)]',
                    { 'field-prefill-highlight': isMessagePrefilled },
                  ]"
                ></textarea>

                <div class="flex items-center justify-between text-[11px] gap-2">
                  <span v-if="inquiryForm.errors.message" class="text-[#B42318]">
                    {{ inquiryForm.errors.message }}
                  </span>
                  <span v-else class="text-[var(--landing-text-secondary)]">
                    Tip: klik chip kategori di atas untuk memasukkan ke pesan secara otomatis.
                  </span>
                  <span class="text-[var(--landing-text-secondary)] tabular-nums shrink-0">
                    {{ inquiryForm.message.length }} / 3000
                  </span>
                </div>
              </div>

              <button
                type="submit"
                :disabled="inquiryForm.processing"
                class="w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-xl bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-[var(--landing-surface)] font-bold text-sm shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-primary)] transition-colors disabled:opacity-70"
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

    <!-- Footer -->
    <footer class="bg-[var(--landing-footer-bg)] text-[var(--landing-footer-text-secondary)] py-12 border-t border-[var(--landing-border-dark)] text-xs">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-left">
        <div>
          <div class="font-semibold text-[var(--landing-footer-text-primary)] text-sm">{{ s('company_name', 'PT Agung Wijaya Nitya') }}</div>
          <p class="mt-1">
            {{ s('company_address', 'Kabupaten Badung, Bali') }} · Penyedia Aktif UMKK · Katalog Elektronik Resmi INAPROC LKPP
          </p>
        </div>
        <div class="flex flex-wrap items-center justify-center gap-4 text-[var(--landing-footer-text-secondary)]">
          <Link href="/artikel" class="hover:text-[var(--landing-footer-text-primary)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--landing-footer-text-primary)] rounded transition-colors">Artikel</Link>
          <span>·</span>
          <a href="/admin" class="hover:text-[var(--landing-footer-text-primary)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--landing-footer-text-primary)] rounded transition-colors">Admin CMS</a>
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
  background: rgba(255, 255, 255, 0);
  border-bottom: 1px solid rgba(8, 47, 77, 0);
  box-shadow: 0 4px 20px rgba(8, 47, 77, 0);
  opacity: 1;
  transform: translate3d(0, 0, 0);
  visibility: visible;
  transition:
    background-color 420ms var(--ease-out-expo),
    border-color 420ms var(--ease-out-expo),
    box-shadow 420ms var(--ease-out-expo),
    opacity 360ms var(--ease-out-expo),
    transform 420ms var(--ease-out-expo),
    visibility 360ms var(--ease-out-expo);
}

.site-header.is-hidden-during-hero {
  opacity: 0;
  transform: translate3d(0, -100%, 0);
  pointer-events: none;
  visibility: hidden;
}

.site-header.is-scrolled {
  background: var(--brand-white);
  border-bottom-color: var(--landing-border-subtle);
  box-shadow: 0 4px 20px rgba(8, 47, 77, 0.08);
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
  object-fit: contain;
  background: transparent;
}

.brand-copy {
  display: flex;
  flex-direction: column;
  line-height: 1.15;
}

.brand-title {
  font-size: 0.9375rem;
  font-weight: 600;
  color: var(--brand-white);
  transition: color 420ms var(--ease-out-expo);
}

.brand-sub {
  font-size: 0.625rem;
  font-weight: 500;
  letter-spacing: 0.05em;
  color: var(--brand-text-on-navy-muted);
  transition: color 420ms var(--ease-out-expo);
}

.site-header.is-scrolled .brand-title {
  color: var(--brand-text);
}

.site-header.is-scrolled .brand-sub {
  color: var(--landing-text-secondary);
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
  color: rgba(255, 255, 255, 0.88);
  opacity: 1;
  transition: color 420ms var(--ease-out-expo);
}

.nav-link::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  bottom: -2px;
  height: 2px;
  border-radius: 999px;
  background: var(--brand-primary);
  transform: scaleX(0);
  transform-origin: center;
  transition: transform 0.2s ease;
}

.nav-link:hover,
.nav-link.is-active {
  color: var(--brand-white);
}

.nav-link.is-active {
  font-weight: 600;
}

.nav-link.is-active::after {
  transform: scaleX(1);
}

.site-header.is-scrolled .nav-link {
  color: var(--landing-text-secondary);
}

.site-header.is-scrolled .nav-link:hover,
.site-header.is-scrolled .nav-link.is-active {
  color: var(--brand-text);
}

.nav-link:focus-visible,
.btn-header-quote:focus-visible,
.mobile-menu-toggle:focus-visible,
.mobile-nav-link:focus-visible {
  outline: 2px solid var(--brand-white);
  outline-offset: 3px;
  border-radius: 6px;
}

.site-header.is-scrolled .nav-link:focus-visible,
.site-header.is-scrolled .btn-header-quote:focus-visible,
.site-header.is-scrolled .mobile-menu-toggle:focus-visible,
.site-header.is-scrolled .mobile-nav-link:focus-visible {
  outline-color: var(--brand-primary);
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
  background: var(--brand-primary);
  color: var(--brand-white);
  font-size: 0.8125rem;
  font-weight: 600;
  text-decoration: none;
  transition: background 0.2s ease;
  white-space: nowrap;
}

.btn-header-quote:hover {
  background: var(--brand-primary-hover);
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
    width: 44px;
    height: 44px;
    min-height: 44px;
    min-width: 44px;
    padding: 0;
    border-radius: 12px;
    flex-shrink: 0;
    cursor: pointer;
    color: var(--brand-white);
    border: 1px solid rgba(255, 255, 255, 0.32);
    background: rgba(8, 47, 77, 0.28);
    transition:
      background-color 420ms var(--ease-out-expo),
      border-color 420ms var(--ease-out-expo),
      color 420ms var(--ease-out-expo);
  }
  .mobile-menu-toggle:hover {
    border-color: var(--brand-white);
    background: rgba(8, 47, 77, 0.48);
  }
  .site-header.is-scrolled .mobile-menu-toggle {
    color: var(--brand-text);
    border-color: var(--landing-border-subtle);
    background: var(--brand-white);
  }
  .site-header.is-scrolled .mobile-menu-toggle:hover {
    border-color: var(--brand-primary);
    color: var(--brand-primary);
    background: var(--brand-white);
  }
  .mobile-nav-panel {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
    padding: 0.75rem clamp(1rem, 3.5vw, 3rem) 1rem;
    background: var(--brand-white);
    border-bottom: 1px solid var(--landing-border-subtle);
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
    color: var(--brand-text);
  }
  .mobile-nav-link.is-active {
    font-weight: 600;
    border-left: 3px solid var(--brand-primary);
    background: var(--brand-tint);
    color: var(--brand-primary);
  }
}

@media (max-width: 420px) {
  .btn-header-quote {
    padding: 0.5rem 0.9rem;
    font-size: 0.75rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .site-header,
  .brand-title,
  .brand-sub,
  .nav-link,
  .mobile-menu-toggle {
    transition: none !important;
  }
  .site-header.is-hidden-during-hero {
    opacity: 1;
    transform: none;
    visibility: visible;
    pointer-events: auto;
  }
}
</style>
