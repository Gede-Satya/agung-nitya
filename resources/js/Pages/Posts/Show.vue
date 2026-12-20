<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { Head, Link } from '@inertiajs/vue3';
import { prefersReducedMotion, useScrollReveal } from '@/composables/useScrollReveal';

interface PostData {
  id: number;
  title: string;
  slug: string;
  category: string;
  excerpt: string | null;
  content: string;
  cover_image: string | null;
  published_at: string | null;
  author?: {
    name: string;
  } | null;
}

const props = defineProps<{
  post: PostData;
  relatedPosts: PostData[];
  siteSettings?: Record<string, string>;
}>();

const mainRef = ref<HTMLElement | null>(null);
const articleRef = ref<HTMLElement | null>(null);
const readProgress = ref(0);
const coverOffset = ref(0);
const textSize = ref<'sm' | 'md' | 'lg'>('md');
const linkCopied = ref(false);
let scrollRaf: number | null = null;
let copyTimer: number | null = null;

useScrollReveal(mainRef);

const readingMinutes = computed(() => {
  const words = props.post.content.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
});

const bodySizeClass = computed(() => {
  if (textSize.value === 'sm') return 'text-sm leading-relaxed';
  if (textSize.value === 'lg') return 'text-lg sm:text-xl leading-relaxed';
  return 'text-base leading-relaxed';
});

const coverParallaxStyle = computed(() =>
  coverOffset.value === 0
    ? undefined
    : { transform: `translate3d(0, ${coverOffset.value.toFixed(2)}px, 0) scale(1.06)` },
);

async function copyArticleLink() {
  try {
    const url = window.location.href;
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(url);
    } else {
      const ta = document.createElement('textarea');
      ta.value = url;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    linkCopied.value = true;
    if (copyTimer !== null) window.clearTimeout(copyTimer);
    copyTimer = window.setTimeout(() => {
      linkCopied.value = false;
    }, 1800);
  } catch {
    linkCopied.value = false;
  }
}

function scrollToTop() {
  window.scrollTo({
    top: 0,
    behavior: prefersReducedMotion() ? 'auto' : 'smooth',
  });
}

function updateScrollMetrics() {
  scrollRaf = null;
  const article = articleRef.value;
  if (!article) return;

  const rect = article.getBoundingClientRect();
  const articleTop = rect.top + window.scrollY;
  const articleHeight = article.offsetHeight;
  const denom = Math.max(1, articleHeight - window.innerHeight * 0.7);
  const progress = Math.min(1, Math.max(0, (window.scrollY - articleTop) / denom));
  readProgress.value = progress;

  if (prefersReducedMotion()) {
    coverOffset.value = 0;
  } else {
    const raw = (window.scrollY - articleTop) * 0.08;
    coverOffset.value = Math.max(-18, Math.min(18, raw));
  }
}

function onScroll() {
  if (scrollRaf !== null) return;
  scrollRaf = window.requestAnimationFrame(updateScrollMetrics);
}

onMounted(() => {
  updateScrollMetrics();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
});

onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll);
  window.removeEventListener('resize', onScroll);
  if (scrollRaf !== null) {
    window.cancelAnimationFrame(scrollRaf);
    scrollRaf = null;
  }
  if (copyTimer !== null) {
    window.clearTimeout(copyTimer);
    copyTimer = null;
  }
});

function formatDate(str: string | null) {
  if (!str) return '';
  return new Date(str).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}
</script>

<template>
  <div class="min-h-screen bg-[#f4f4f6] text-[#171721] flex flex-col font-sans antialiased">
    <Head :title="`${post.title} - PT Agung Wijaya Nitya`" />

    <!-- Reading Progress Bar -->
    <div aria-hidden="true" class="fixed top-0 left-0 right-0 z-50 h-[3px] pointer-events-none bg-transparent">
      <div
        class="h-full bg-[#5266eb] origin-left motion-reduce:hidden"
        :style="{ transform: `scaleX(${readProgress})` }"
      />
    </div>

    <header class="bg-[#171721] text-white border-b border-white/10">
      <div class="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <Link href="/" class="flex items-center gap-2.5">
          <img src="/images/logo-awn-transparent.png" alt="Logo" class="w-8 h-8 object-contain" />
          <span class="font-semibold text-sm">{{ siteSettings?.company_name || 'PT Agung Wijaya Nitya' }}</span>
        </Link>

        <nav class="flex items-center gap-4 sm:gap-6 text-xs font-medium" aria-label="Navigasi Artikel">
          <Link href="/" class="text-slate-300 hover:text-white transition-colors">Beranda</Link>
          <Link href="/katalog" class="text-slate-300 hover:text-white transition-colors hidden sm:inline">Katalog</Link>
          <Link href="/artikel" class="text-white font-semibold underline underline-offset-8 decoration-2 decoration-[#8192ff]" aria-current="page">Artikel</Link>
          <a href="/#kontak" class="px-4 py-1.5 rounded-full bg-[#5266eb] hover:bg-[#4256dc] text-white font-semibold transition-colors whitespace-nowrap">
            Minta Penawaran
          </a>
        </nav>
      </div>
    </header>

    <main ref="mainRef" class="page-enter flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-10 space-y-10">
      <div>
        <Link href="/artikel" class="group inline-flex items-center gap-1 text-xs font-semibold text-[#3f52d6] hover:underline">
          <span aria-hidden="true" class="inline-block transition-transform duration-200 group-hover:-translate-x-0.5 motion-reduce:transform-none">&larr;</span>
          <span>Kembali ke Daftar Artikel</span>
        </Link>
      </div>

      <article ref="articleRef" class="bg-white rounded-3xl border border-slate-200 overflow-hidden">
        <div v-if="post.cover_image" class="aspect-[16/9] bg-slate-100 border-b border-slate-100 overflow-hidden">
          <img
            :src="post.cover_image"
            :alt="post.title"
            class="w-full h-full object-cover will-change-transform motion-reduce:transform-none"
            :style="coverParallaxStyle"
          />
        </div>

        <div class="p-6 sm:p-10 space-y-6">
          <div data-reveal class="flex flex-wrap items-center gap-3 text-xs text-slate-500">
            <span class="px-2.5 py-0.5 rounded-full bg-blue-50 text-[#3f52d6] font-semibold">
              {{ post.category }}
            </span>
            <span v-if="post.published_at">{{ formatDate(post.published_at) }}</span>
            <span v-if="post.author">· {{ post.author.name }}</span>
            <span class="tabular-nums">· {{ readingMinutes }} menit baca</span>
          </div>

          <h1 data-reveal="mask" data-reveal-delay="50" class="text-2xl sm:text-4xl font-semibold tracking-tight text-[#171721] leading-tight">
            {{ post.title }}
          </h1>

          <!-- Interactive Reader Controls Bar -->
          <div class="flex flex-wrap items-center justify-between gap-3 py-3 border-y border-slate-100">
            <div class="inline-flex items-center gap-1 rounded-full bg-slate-100 p-1" role="group" aria-label="Ukuran teks artikel">
              <button
                type="button"
                @click="textSize = 'sm'"
                :aria-pressed="textSize === 'sm'"
                :class="[
                  'min-h-[32px] px-3 rounded-full text-xs font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#3f52d6]',
                  textSize === 'sm' ? 'bg-white text-[#171721] shadow-sm' : 'text-[#4a4a58] hover:text-[#171721]',
                ]"
              >
                Kecil
              </button>
              <button
                type="button"
                @click="textSize = 'md'"
                :aria-pressed="textSize === 'md'"
                :class="[
                  'min-h-[32px] px-3 rounded-full text-xs font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#3f52d6]',
                  textSize === 'md' ? 'bg-white text-[#171721] shadow-sm' : 'text-[#4a4a58] hover:text-[#171721]',
                ]"
              >
                Normal
              </button>
              <button
                type="button"
                @click="textSize = 'lg'"
                :aria-pressed="textSize === 'lg'"
                :class="[
                  'min-h-[32px] px-3 rounded-full text-xs font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#3f52d6]',
                  textSize === 'lg' ? 'bg-white text-[#171721] shadow-sm' : 'text-[#4a4a58] hover:text-[#171721]',
                ]"
              >
                Besar
              </button>
            </div>

            <button
              type="button"
              @click="copyArticleLink"
              class="inline-flex items-center gap-1.5 min-h-[36px] px-3.5 rounded-full border border-slate-200 bg-white text-xs font-semibold text-[#171721] hover:border-[#3f52d6] hover:text-[#3f52d6] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#3f52d6]"
            >
              <svg v-if="linkCopied" aria-hidden="true" class="w-3.5 h-3.5 text-emerald-600" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8.5l3 3 7-7" /></svg>
              <span>{{ linkCopied ? 'Tautan disalin' : 'Salin tautan' }}</span>
            </button>
          </div>

          <p v-if="post.excerpt" data-reveal data-reveal-delay="90" class="text-base text-[#4a4a58] leading-relaxed border-l-2 border-[#3f52d6] pl-4">
            {{ post.excerpt }}
          </p>

          <div
            data-reveal
            data-reveal-delay="120"
            :class="['text-slate-700 whitespace-pre-line pt-2 transition-[font-size] duration-200', bodySizeClass]"
          >
            {{ post.content }}
          </div>
        </div>
      </article>

      <section v-if="relatedPosts.length > 0" class="space-y-4">
        <h2 data-reveal class="text-base font-semibold text-[#171721]">Artikel Terkait Lainnya</h2>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Link
            v-for="(rel, idx) in relatedPosts"
            :key="rel.id"
            :href="`/artikel/${rel.slug}`"
            data-reveal="scale"
            :data-reveal-delay="idx * 65"
            class="bg-white rounded-xl border border-slate-200 p-4 hover:border-[#3f52d6] hover:-translate-y-0.5 hover:shadow-[0_10px_24px_-14px_rgba(23,23,33,0.14)] transition-all duration-200 motion-reduce:hover:translate-y-0"
          >
            <div class="text-[11px] font-semibold text-[#3f52d6] uppercase tracking-wider">{{ rel.category }}</div>
            <div class="text-sm font-semibold text-[#171721] mt-1 line-clamp-2">{{ rel.title }}</div>
          </Link>
        </div>
      </section>
    </main>

    <!-- Floating Back to Top -->
    <Transition name="tray-rise">
      <button
        v-if="readProgress > 0.35"
        type="button"
        aria-label="Kembali ke atas halaman"
        @click="scrollToTop"
        class="fixed bottom-5 right-5 z-40 inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-full bg-[#171721] hover:bg-[#2a2a38] text-white text-xs font-semibold shadow-lg border border-white/10 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#8192ff]"
      >
        <span aria-hidden="true">&uarr;</span>
        <span>Ke Atas</span>
      </button>
    </Transition>

    <footer class="bg-[#171721] text-[#c3c3cc] py-8 text-xs border-t border-white/10">
      <div class="max-w-5xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <span>{{ siteSettings?.company_name || 'PT Agung Wijaya Nitya' }} · {{ siteSettings?.company_address || 'Kabupaten Badung, Bali' }}</span>
        <Link href="/" class="text-slate-400 hover:text-white">Halaman Utama</Link>
      </div>
    </footer>
  </div>
</template>
