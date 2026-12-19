<script setup lang="ts">
import { Head, Link } from '@inertiajs/vue3';

interface PostItem {
  id: number;
  title: string;
  slug: string;
  category: string;
  excerpt: string | null;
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

defineProps<{
  posts: PaginatedData<PostItem>;
  categories: string[];
  currentCategory: string | null;
  siteSettings?: Record<string, string>;
}>();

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

    <main class="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-12 space-y-8">
      <div class="space-y-2">
        <span class="text-xs font-semibold text-[#3f52d6] uppercase tracking-wider">
          INFORMASI &amp; PANDUAN PENGADAAN
        </span>
        <h1 class="text-3xl sm:text-4xl font-semibold tracking-tight text-[#171721]">
          Artikel &amp; Pembaruan Katalog
        </h1>
      </div>

      <div v-if="categories.length > 0" class="flex flex-wrap gap-2 text-xs font-semibold">
        <Link
          href="/artikel"
          :class="['px-3.5 py-1.5 rounded-full border transition-colors', !currentCategory ? 'bg-[#171721] text-white border-[#171721]' : 'bg-white text-slate-700 border-slate-200 hover:border-slate-400']"
        >
          Semua Topik
        </Link>
        <Link
          v-for="cat in categories"
          :key="cat"
          :href="`/artikel?category=${encodeURIComponent(cat)}`"
          :class="['px-3.5 py-1.5 rounded-full border transition-colors', currentCategory === cat ? 'bg-[#171721] text-white border-[#171721]' : 'bg-white text-slate-700 border-slate-200 hover:border-slate-400']"
        >
          {{ cat }}
        </Link>
      </div>

      <div v-if="posts.data.length === 0" class="bg-white rounded-2xl border border-slate-200 p-12 text-center text-sm text-slate-500">
        Belum ada artikel yang diterbitkan pada topik ini.
      </div>

      <div v-else class="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Link
          v-for="post in posts.data"
          :key="post.id"
          :href="`/artikel/${post.slug}`"
          class="group bg-white rounded-2xl border border-slate-200 overflow-hidden hover:border-[#3f52d6] transition-colors flex flex-col justify-between"
        >
          <div>
            <div v-if="post.cover_image" class="aspect-[16/9] bg-slate-100 overflow-hidden border-b border-slate-100">
              <img :src="post.cover_image" :alt="post.title" class="w-full h-full object-cover" />
            </div>
            <div class="p-5 space-y-2">
              <div class="flex items-center justify-between text-[11px] font-semibold">
                <span class="text-[#3f52d6] uppercase tracking-wider">{{ post.category }}</span>
                <span class="text-slate-400">{{ formatDate(post.published_at) }}</span>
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
            Baca artikel &rarr;
          </div>
        </Link>
      </div>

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
