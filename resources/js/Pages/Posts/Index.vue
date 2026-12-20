<script setup lang="ts">
import { computed, ref } from 'vue';
import { Head, Link } from '@inertiajs/vue3';
import { useScrollReveal } from '@/composables/useScrollReveal';
import { createTiltHandlers } from '@/composables/useCardTilt';

interface PostItem {
  id: number;
  title: string;
  slug: string;
  category: string;
  excerpt: string | null;
  content?: string | null;
  cover_image: string | null;
  published_at: string | null;
  author?: {
    name: string;
  } | null;
}

interface PaginatedData<T> {
  data: T[];
  current_page: number;
  last_page: number;
  next_page_url: string | null;
  prev_page_url: string | null;
}

const props = defineProps<{
  posts: PaginatedData<PostItem>;
  categories: string[];
  currentCategory: string | null;
  siteSettings?: Record<string, string>;
}>();

const mainRef = ref<HTMLElement | null>(null);
const searchTerm = ref('');
const tilt = createTiltHandlers(2.5);

const filteredPosts = computed(() => {
  const q = searchTerm.value.trim().toLowerCase();
  if (!q) return props.posts.data;
  return props.posts.data.filter(
    (post) =>
      post.title.toLowerCase().includes(q) ||
      post.category.toLowerCase().includes(q) ||
      (post.excerpt?.toLowerCase().includes(q) ?? false),
  );
});

useScrollReveal(mainRef, () => filteredPosts.value.map((p) => p.id).join(','));

function estimateReadMinutes(content?: string | null): number | null {
  if (!content) return null;
  const words = content.trim().split(/\s+/).filter(Boolean).length;
  if (words === 0) return null;
  return Math.max(1, Math.ceil(words / 200));
}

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
    <Head title="Artikel & Informasi Pengadaan - PT Agung Wijaya Nitya" />

    <header class="bg-[#171721] text-white border-b border-white/10">
      <div class="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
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

    <main ref="mainRef" class="page-enter flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-12 space-y-7">
      <div class="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div class="space-y-2">
          <span data-reveal class="inline-block text-xs font-semibold text-[#3f52d6] uppercase tracking-wider">
            INFORMASI &amp; PANDUAN PENGADAAN
          </span>
          <h1 data-reveal="mask" data-reveal-delay="50" class="text-3xl sm:text-4xl font-semibold tracking-tight text-[#171721]">
            Artikel &amp; Pembaruan Katalog
          </h1>
        </div>

        <div data-reveal data-reveal-delay="90" class="relative w-full md:w-80">
          <label for="posts-search" class="sr-only">Cari artikel</label>
          <input
            id="posts-search"
            v-model="searchTerm"
            type="search"
            placeholder="Cari judul atau topik artikel..."
            class="w-full rounded-xl border border-slate-300 bg-white pl-4 pr-10 py-2.5 text-sm text-[#171721] focus:border-[#5266eb] focus:ring-1 focus:ring-[#5266eb] min-h-[44px]"
          />
          <button
            v-if="searchTerm"
            type="button"
            aria-label="Hapus pencarian artikel"
            @click="searchTerm = ''"
            class="absolute right-2 top-1/2 -translate-y-1/2 inline-flex items-center justify-center w-8 h-8 rounded-lg text-slate-400 hover:text-[#171721] hover:bg-slate-100 transition-colors"
          >
            <svg aria-hidden="true" class="w-4 h-4" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"><path d="M4 4l8 8M12 4l-8 8" /></svg>
          </button>
        </div>
      </div>

      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div v-if="categories.length > 0" data-reveal data-reveal-delay="85" class="flex flex-wrap gap-2 text-xs font-semibold">
          <Link
            href="/artikel"
            :class="['min-h-[38px] inline-flex items-center px-3.5 rounded-full border transition-colors', !currentCategory ? 'bg-[#171721] text-white border-[#171721]' : 'bg-white text-slate-700 border-slate-200 hover:border-slate-400']"
          >
            Semua Topik
          </Link>
          <Link
            v-for="cat in categories"
            :key="cat"
            :href="`/artikel?category=${encodeURIComponent(cat)}`"
            :class="['min-h-[38px] inline-flex items-center px-3.5 rounded-full border transition-colors', currentCategory === cat ? 'bg-[#171721] text-white border-[#171721]' : 'bg-white text-slate-700 border-slate-200 hover:border-slate-400']"
          >
            {{ cat }}
          </Link>
        </div>

        <span aria-live="polite" class="text-xs font-medium text-[#4a4a58] tabular-nums">
          Menampilkan {{ filteredPosts.length }} artikel
        </span>
      </div>

      <div v-if="filteredPosts.length === 0" data-reveal="scale" class="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-3">
        <p class="text-sm font-medium text-[#171721]">
          {{ searchTerm ? `Tidak ada artikel yang cocok dengan "${searchTerm}".` : 'Belum ada artikel yang diterbitkan pada topik ini.' }}
        </p>
        <button
          v-if="searchTerm"
          type="button"
          @click="searchTerm = ''"
          class="min-h-[40px] px-4 rounded-full bg-[#171721] text-white text-xs font-semibold hover:bg-slate-800 transition-colors"
        >
          Reset Pencarian
        </button>
      </div>

      <TransitionGroup v-else tag="div" name="grid-flow" class="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Link
          v-for="(post, idx) in filteredPosts"
          :key="post.id"
          :href="`/artikel/${post.slug}`"
          data-reveal="scale"
          :data-reveal-delay="(idx % 3) * 70"
          class="tilt-surface group bg-white rounded-2xl border border-slate-200 overflow-hidden hover:border-[#3f52d6] hover:shadow-[0_12px_28px_-16px_rgba(23,23,33,0.14)] flex flex-col justify-between"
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
              <div class="flex flex-wrap items-center justify-between gap-2 text-[11px] font-semibold">
                <span class="text-[#3f52d6] uppercase tracking-wider">{{ post.category }}</span>
                <span class="text-slate-500">
                  {{ formatDate(post.published_at) }}<template v-if="estimateReadMinutes(post.content)"> · {{ estimateReadMinutes(post.content) }} mnt</template>
                </span>
              </div>
              <h2 class="font-semibold text-[#171721] text-lg leading-snug group-hover:text-[#3f52d6] transition-colors">
                {{ post.title }}
              </h2>
              <p v-if="post.excerpt" class="text-xs text-[#4a4a58] line-clamp-3 leading-relaxed">
                {{ post.excerpt }}
              </p>
            </div>
          </div>
          <div class="px-5 pb-4 text-xs font-semibold text-[#3f52d6]">
            <span class="inline-flex items-center gap-1 group-hover:translate-x-1 transition-transform duration-200 motion-reduce:transform-none">
              Baca artikel &rarr;
            </span>
          </div>
        </Link>
      </TransitionGroup>

      <div v-if="posts.last_page > 1" class="flex items-center justify-between text-xs pt-4">
        <Link v-if="posts.prev_page_url" :href="posts.prev_page_url" class="px-4 py-2 rounded-xl bg-white border border-slate-200 font-semibold">
          &larr; Sebelumnya
        </Link>
        <span v-else />
        <Link v-if="posts.next_page_url" :href="posts.next_page_url" class="px-4 py-2 rounded-xl bg-white border border-slate-200 font-semibold">
          Berikutnya &rarr;
        </Link>
      </div>
    </main>

    <footer class="bg-[#171721] text-[#c3c3cc] py-8 text-xs border-t border-white/10">
      <div class="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <span>{{ siteSettings?.company_name || 'PT Agung Wijaya Nitya' }} · {{ siteSettings?.company_address || 'Kabupaten Badung, Bali' }}</span>
        <Link href="/admin" class="text-slate-400 hover:text-white">Admin CMS</Link>
      </div>
    </footer>
  </div>
</template>
