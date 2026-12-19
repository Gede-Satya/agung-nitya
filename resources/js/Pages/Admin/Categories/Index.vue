<script setup lang="ts">
import { ref } from 'vue';
import { Head, Link, router } from '@inertiajs/vue3';
import AdminLayout from '@/Layouts/AdminLayout.vue';

interface CategoryItem {
  id: number;
  slug: string;
  order_label: string;
  short_title: string;
  title: string;
  subtitle: string | null;
  cover_image: string | null;
  theme: string;
  products_count: number;
  is_active: boolean;
  order_num: number;
}

const props = defineProps<{
  categories: CategoryItem[];
  filters: {
    q?: string;
    status?: string | null;
  };
}>();

const search = ref(props.filters?.q || '');
const statusFilter = ref(props.filters?.status || '');

function applyFilters() {
  router.get(
    route('admin.categories.index'),
    {
      q: search.value.trim() || undefined,
      status: statusFilter.value || undefined,
    },
    { preserveState: true, replace: true }
  );
}

function resetFilters() {
  search.value = '';
  statusFilter.value = '';
  applyFilters();
}

function toggleStatus(cat: CategoryItem) {
  router.patch(route('admin.categories.toggle', cat.id), {}, { preserveScroll: true });
}

function deleteCategory(cat: CategoryItem) {
  if (confirm(`Hapus kategori "${cat.short_title}"? Semua produk di dalamnya juga akan ikut terhapus.`)) {
    router.delete(route('admin.categories.destroy', cat.id), { preserveScroll: true });
  }
}
</script>

<template>
  <AdminLayout>
    <Head title="Kelola Kategori Barang" />

    <template #header>
      Kategori Barang Katalog
    </template>

    <div class="space-y-6 max-w-7xl mx-auto">
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 class="text-xl font-semibold text-[#171721]">Daftar Kategori Barang Inti</h2>
          <p class="text-xs text-[#4a4a58] mt-0.5">
            Kategori yang aktif ditampilkan pada slider 3D dan etalase detail halaman utama.
          </p>
        </div>

        <Link
          :href="route('admin.categories.create')"
          class="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#3f52d6] hover:bg-[#3244be] text-white text-xs font-semibold transition-colors"
        >
          + Tambah Kategori
        </Link>
      </div>

      <!-- Filter Bar -->
      <form
        @submit.prevent="applyFilters"
        class="bg-white p-4 rounded-xl border border-slate-200 flex flex-wrap items-center gap-3 justify-between"
      >
        <div class="flex flex-wrap items-center gap-3 flex-1">
          <input
            v-model="search"
            type="text"
            placeholder="Cari nama singkat, judul, atau slug..."
            class="w-full sm:w-72 rounded-xl border-slate-300 text-xs py-2 focus:border-[#3f52d6] focus:ring-[#3f52d6]"
          />
          <select
            v-model="statusFilter"
            @change="applyFilters"
            class="rounded-xl border-slate-300 text-xs py-2 focus:border-[#3f52d6] focus:ring-[#3f52d6]"
          >
            <option value="">Semua Status</option>
            <option value="active">Aktif</option>
            <option value="inactive">Nonaktif</option>
          </select>
          <button
            type="submit"
            class="px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800"
          >
            Cari
          </button>
          <button
            v-if="filters.q || filters.status"
            @click="resetFilters"
            type="button"
            class="text-xs font-medium text-slate-600 hover:underline"
          >
            Reset
          </button>
        </div>

        <div class="text-xs text-slate-500">
          Menampilkan <strong class="text-[#171721]">{{ categories.length }}</strong> kategori
        </div>
      </form>

      <!-- Categories Table -->
      <div class="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full text-left text-sm text-slate-700">
            <thead class="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider border-b border-slate-200">
              <tr>
                <th scope="col" class="px-5 py-3.5 w-16 text-center">Urutan</th>
                <th scope="col" class="px-5 py-3.5">Kategori &amp; Judul</th>
                <th scope="col" class="px-5 py-3.5">Tema</th>
                <th scope="col" class="px-5 py-3.5 text-center">Produk</th>
                <th scope="col" class="px-5 py-3.5 text-center">Status</th>
                <th scope="col" class="px-5 py-3.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              <tr v-if="categories.length === 0">
                <td colspan="6" class="p-8 text-center text-xs text-slate-500">
                  Tidak ada kategori yang cocok dengan filter ini.
                  <Link :href="route('admin.categories.create')" class="text-[#3f52d6] font-semibold hover:underline ml-1">
                    Tambah kategori baru
                  </Link>
                </td>
              </tr>
              <tr v-for="cat in categories" :key="cat.id" class="hover:bg-slate-50/80 transition-colors">
                <td class="px-5 py-4 text-center">
                  <span class="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-slate-100 font-mono font-bold text-slate-800 text-xs">
                    {{ cat.order_label }}
                  </span>
                </td>
                <td class="px-5 py-4">
                  <div class="flex items-center gap-3">
                    <img
                      v-if="cat.cover_image"
                      :src="cat.cover_image"
                      alt=""
                      class="w-10 h-10 object-contain rounded-lg bg-slate-100 p-1 border border-slate-200 shrink-0"
                    />
                    <div class="min-w-0">
                      <div class="font-semibold text-[#171721]">{{ cat.short_title }}</div>
                      <div class="text-xs text-slate-500 line-clamp-1">{{ cat.title }}</div>
                    </div>
                  </div>
                </td>
                <td class="px-5 py-4">
                  <span class="inline-block px-2.5 py-0.5 rounded-full text-xs font-medium capitalize bg-slate-100 text-slate-700">
                    {{ cat.theme }}
                  </span>
                </td>
                <td class="px-5 py-4 text-center">
                  <Link
                    :href="route('admin.products.index', { category_id: cat.id })"
                    class="inline-block px-2.5 py-1 rounded-md text-xs font-semibold text-[#3f52d6] hover:bg-blue-50"
                  >
                    {{ cat.products_count }} Item
                  </Link>
                </td>
                <td class="px-5 py-4 text-center">
                  <button
                    @click="toggleStatus(cat)"
                    type="button"
                    :class="[
                      'inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold transition-colors',
                      cat.is_active ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200' : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                    ]"
                  >
                    {{ cat.is_active ? 'Aktif' : 'Nonaktif' }}
                  </button>
                </td>
                <td class="px-5 py-4 text-right whitespace-nowrap space-x-2">
                  <Link
                    :href="route('admin.categories.edit', cat.id)"
                    class="inline-flex items-center px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-[#3f52d6] hover:text-white text-xs font-semibold text-slate-700 transition-colors"
                  >
                    Edit
                  </Link>
                  <button
                    @click="deleteCategory(cat)"
                    type="button"
                    class="inline-flex items-center px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-rose-600 hover:text-white text-xs font-semibold text-rose-600 transition-colors"
                  >
                    Hapus
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </AdminLayout>
</template>
