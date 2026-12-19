<script setup lang="ts">
import { ref } from 'vue';
import { Head, Link, router } from '@inertiajs/vue3';
import AdminLayout from '@/Layouts/AdminLayout.vue';

interface PostItem {
  id: number;
  title: string;
  slug: string;
  category: string;
  excerpt: string | null;
  cover_image: string | null;
  status: 'draft' | 'published' | 'archived';
  published_at: string | null;
  created_at: string;
  author?: {
    id: number;
    name: string;
  } | null;
}

interface PaginatedData<T> {
  data: T[];
  current_page: number;
  last_page: number;
  next_page_url: string | null;
  prev_page_url: string | null;
  total: number;
}

const props = defineProps<{
  posts: PaginatedData<PostItem>;
  categories: string[];
  filters: {
    q?: string;
    status?: string | null;
    category?: string | null;
  };
}>();

const search = ref(props.filters?.q || '');
const statusFilter = ref(props.filters?.status || '');
const categoryFilter = ref(props.filters?.category || '');

function applyFilters() {
  router.get(
    route('admin.posts.index'),
    {
      q: search.value.trim() || undefined,
      status: statusFilter.value || undefined,
      category: categoryFilter.value || undefined,
    },
    { preserveState: true, replace: true }
  );
}

function resetFilters() {
  search.value = '';
  statusFilter.value = '';
  categoryFilter.value = '';
  applyFilters();
}

function toggleStatus(post: PostItem) {
  router.patch(route('admin.posts.toggle', post.id), {}, { preserveScroll: true });
}

function deletePost(post: PostItem) {
  if (confirm(`Hapus artikel "${post.title}"?`)) {
    router.delete(route('admin.posts.destroy', post.id), { preserveScroll: true });
  }
}

function formatDate(str: string | null) {
  if (!str) return '-';
  return new Date(str).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}
</script>

<template>
  <AdminLayout>
    <Head title="Kelola Artikel & Berita" />

    <template #header>
      Artikel &amp; Berita CMS
    </template>

    <div class="space-y-6 max-w-7xl mx-auto">
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 class="text-xl font-semibold text-[#171721]">Artikel &amp; Panduan Pengadaan</h2>
          <p class="text-xs text-[#4a4a58] mt-0.5">
            Artikel berstatus Terbit tampil otomatis di halaman publik dan bagian bawah beranda.
          </p>
        </div>

        <Link
          :href="route('admin.posts.create')"
          class="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#3f52d6] hover:bg-[#3244be] text-white text-xs font-semibold transition-colors"
        >
          + Tulis Artikel Baru
        </Link>
      </div>

      <!-- Filters -->
      <form
        @submit.prevent="applyFilters"
        class="bg-white p-4 rounded-xl border border-slate-200 flex flex-wrap items-center gap-3 justify-between"
      >
        <div class="flex flex-wrap items-center gap-3 flex-1">
          <input
            v-model="search"
            type="text"
            placeholder="Cari judul atau isi artikel..."
            class="w-full sm:w-64 rounded-xl border-slate-300 text-xs py-2 focus:border-[#3f52d6] focus:ring-[#3f52d6]"
          />
          <select
            v-model="statusFilter"
            @change="applyFilters"
            class="rounded-xl border-slate-300 text-xs py-2 focus:border-[#3f52d6] focus:ring-[#3f52d6]"
          >
            <option value="">Semua Status</option>
            <option value="published">Terbit</option>
            <option value="draft">Draf</option>
            <option value="archived">Diarsipkan</option>
          </select>
          <select
            v-model="categoryFilter"
            @change="applyFilters"
            class="rounded-xl border-slate-300 text-xs py-2 focus:border-[#3f52d6] focus:ring-[#3f52d6]"
          >
            <option value="">Semua Topik</option>
            <option v-for="cat in categories" :key="cat" :value="cat">{{ cat }}</option>
          </select>
          <button
            type="submit"
            class="px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800"
          >
            Cari
          </button>
          <button
            v-if="filters.q || filters.status || filters.category"
            @click="resetFilters"
            type="button"
            class="text-xs font-medium text-slate-600 hover:underline"
          >
            Reset
          </button>
        </div>
        <div class="text-xs text-slate-500">
          Total: <strong class="text-[#171721]">{{ posts.total }}</strong> artikel
        </div>
      </form>

      <!-- Table -->
      <div class="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full text-left text-sm text-slate-700">
            <thead class="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider border-b border-slate-200">
              <tr>
                <th scope="col" class="px-5 py-3.5">Judul Artikel</th>
                <th scope="col" class="px-5 py-3.5">Topik</th>
                <th scope="col" class="px-5 py-3.5">Penulis</th>
                <th scope="col" class="px-5 py-3.5 text-center">Status</th>
                <th scope="col" class="px-5 py-3.5">Tanggal</th>
                <th scope="col" class="px-5 py-3.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              <tr v-if="posts.data.length === 0">
                <td colspan="6" class="p-8 text-center text-xs text-slate-500">
                  Belum ada artikel yang cocok.
                  <Link :href="route('admin.posts.create')" class="text-[#3f52d6] font-semibold hover:underline ml-1">
                    Buat artikel pertama
                  </Link>
                </td>
              </tr>
              <tr v-for="post in posts.data" :key="post.id" class="hover:bg-slate-50/80 transition-colors">
                <td class="px-5 py-4">
                  <div class="flex items-center gap-3">
                    <img
                      v-if="post.cover_image"
                      :src="post.cover_image"
                      alt=""
                      class="w-12 h-9 object-cover rounded-lg bg-slate-100 border border-slate-200 shrink-0"
                    />
                    <div class="min-w-0">
                      <div class="font-semibold text-[#171721] line-clamp-1">{{ post.title }}</div>
                      <div class="text-xs font-mono text-slate-400 truncate">/artikel/{{ post.slug }}</div>
                    </div>
                  </div>
                </td>
                <td class="px-5 py-4 text-xs font-medium text-slate-700 whitespace-nowrap">
                  {{ post.category }}
                </td>
                <td class="px-5 py-4 text-xs text-slate-600 whitespace-nowrap">
                  {{ post.author?.name || 'Admin' }}
                </td>
                <td class="px-5 py-4 text-center whitespace-nowrap">
                  <button
                    @click="toggleStatus(post)"
                    type="button"
                    :class="[
                      'inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold transition-colors',
                      post.status === 'published'
                        ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                        : post.status === 'archived'
                          ? 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                          : 'bg-amber-100 text-amber-800 hover:bg-amber-200'
                    ]"
                  >
                    {{ post.status === 'published' ? 'Terbit' : post.status === 'archived' ? 'Arsip' : 'Draf' }}
                  </button>
                </td>
                <td class="px-5 py-4 text-xs text-slate-500 whitespace-nowrap">
                  {{ formatDate(post.published_at || post.created_at) }}
                </td>
                <td class="px-5 py-4 text-right whitespace-nowrap space-x-2">
                  <a
                    v-if="post.status === 'published'"
                    :href="route('posts.show', post.slug)"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="inline-flex items-center px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700"
                  >
                    Lihat ↗
                  </a>
                  <Link
                    :href="route('admin.posts.edit', post.id)"
                    class="inline-flex items-center px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-[#3f52d6] hover:text-white text-xs font-semibold text-slate-700 transition-colors"
                  >
                    Edit
                  </Link>
                  <button
                    @click="deletePost(post)"
                    type="button"
                    class="inline-flex items-center px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-rose-600 hover:text-white text-xs font-semibold text-rose-600 transition-colors"
                  >
                    Hapus
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div v-if="posts.last_page > 1" class="px-5 py-3.5 border-t border-slate-100 flex items-center justify-between text-xs">
          <Link
            v-if="posts.prev_page_url"
            :href="posts.prev_page_url"
            class="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 font-medium"
          >
            &larr; Sebelumnya
          </Link>
          <span v-else class="text-slate-400">Halaman Pertama</span>

          <span class="text-slate-600">Halaman {{ posts.current_page }} dari {{ posts.last_page }}</span>

          <Link
            v-if="posts.next_page_url"
            :href="posts.next_page_url"
            class="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 font-medium"
          >
            Berikutnya &rarr;
          </Link>
          <span v-else class="text-slate-400">Halaman Terakhir</span>
        </div>
      </div>
    </div>
  </AdminLayout>
</template>
