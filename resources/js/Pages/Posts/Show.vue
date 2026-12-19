<script setup lang="ts">
import { Head, Link } from '@inertiajs/vue3';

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

defineProps<{
  post: PostData;
  relatedPosts: PostData[];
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
    <Head :title="`${post.title} - PT Agung Wijaya Nitya`" />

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

    <main class="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-10 space-y-10">
      <div>
        <Link href="/artikel" class="text-xs font-semibold text-[#3f52d6] hover:underline">
          &larr; Kembali ke Daftar Artikel
        </Link>
      </div>

      <article class="bg-white rounded-3xl border border-slate-200 overflow-hidden">
        <div v-if="post.cover_image" class="aspect-[16/9] bg-slate-100 border-b border-slate-100 overflow-hidden">
          <img :src="post.cover_image" :alt="post.title" class="w-full h-full object-cover" />
        </div>

        <div class="p-6 sm:p-10 space-y-6">
          <div class="flex flex-wrap items-center gap-3 text-xs text-slate-500">
            <span class="px-2.5 py-0.5 rounded-full bg-blue-50 text-[#3f52d6] font-semibold">
              {{ post.category }}
            </span>
            <span v-if="post.published_at">{{ formatDate(post.published_at) }}</span>
            <span v-if="post.author">· {{ post.author.name }}</span>
          </div>

          <h1 class="text-2xl sm:text-4xl font-semibold tracking-tight text-[#171721] leading-tight">
            {{ post.title }}
          </h1>

          <p v-if="post.excerpt" class="text-base text-[#4a4a58] leading-relaxed border-l-2 border-[#3f52d6] pl-4">
            {{ post.excerpt }}
          </p>

          <div class="text-sm sm:text-base text-slate-700 leading-relaxed whitespace-pre-line pt-2 border-t border-slate-100">
            {{ post.content }}
          </div>
        </div>
      </article>

      <section v-if="relatedPosts.length > 0" class="space-y-4">
        <h2 class="text-base font-semibold text-[#171721]">Artikel Terkait Lainnya</h2>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Link
            v-for="rel in relatedPosts"
            :key="rel.id"
            :href="`/artikel/${rel.slug}`"
            class="bg-white rounded-xl border border-slate-200 p-4 hover:border-[#3f52d6] transition-colors"
          >
            <div class="text-[11px] font-semibold text-[#3f52d6] uppercase tracking-wider">{{ rel.category }}</div>
            <div class="text-sm font-semibold text-[#171721] mt-1 line-clamp-2">{{ rel.title }}</div>
          </Link>
        </div>
      </section>
    </main>

    <footer class="bg-[#171721] text-[#c3c3cc] py-8 text-xs border-t border-white/10">
      <div class="max-w-5xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <span>{{ siteSettings?.company_name || 'PT Agung Wijaya Nitya' }} · {{ siteSettings?.company_address || 'Kabupaten Badung, Bali' }}</span>
        <Link href="/" class="text-slate-400 hover:text-white">Halaman Utama</Link>
      </div>
    </footer>
  </div>
</template>
