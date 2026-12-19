<script setup lang="ts">
import { ref } from 'vue';
import { Head, Link, router } from '@inertiajs/vue3';
import AdminLayout from '@/Layouts/AdminLayout.vue';

interface CategoryOption {
  id: number;
  short_title: string;
}

interface ProductItem {
  id: number;
  name: string;
  brand: string | null;
  sku: string | null;
  price: number;
  tkdn_percent: number | null;
  image_url: string | null;
  category: {
    id: number;
    short_title: string;
  } | null;
  is_active: boolean;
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
  products: PaginatedData<ProductItem>;
  categories: CategoryOption[];
  selectedCategoryId: string | null;
  filters?: {
    q?: string;
    status?: string | null;
  };
}>();

const currentFilter = ref(props.selectedCategoryId || '');
const search = ref(props.filters?.q || '');
const statusFilter = ref(props.filters?.status || '');

function handleFilter() {
  router.get(
    route('admin.products.index'),
    {
      q: search.value.trim() || undefined,
      category_id: currentFilter.value || undefined,
      status: statusFilter.value || undefined,
    },
    { preserveState: true, replace: true }
  );
}

function resetFilters() {
  search.value = '';
  currentFilter.value = '';
  statusFilter.value = '';
  handleFilter();
}

function toggleStatus(prod: ProductItem) {
  router.patch(route('admin.products.toggle', prod.id), {}, { preserveScroll: true });
}

function formatPrice(val: number) {
  if (!val) return 'Rp -';
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(val);
}

function deleteProduct(id: number, name: string) {
  if (confirm(`Apakah Anda yakin ingin menghapus barang "${name}"?`)) {
    router.delete(route('admin.products.destroy', id), { preserveScroll: true });
  }
}
</script>

<template>
  <AdminLayout>
    <Head title="Kelola Daftar Barang & Spesifikasi" />

    <template #header>
      Produk &amp; Spesifikasi Teknis
    </template>

    <div class="space-y-6 max-w-7xl mx-auto">
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 class="text-xl font-semibold text-[#171721]">Kelola Barang &amp; Tipe</h2>
          <p class="text-xs text-[#4a4a58] mt-0.5">
            Daftar barang terdaftar pada etalase publik dan katalog INAPROC LKPP.
          </p>
        </div>

        <Link
          :href="route('admin.products.create')"
          class="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#3f52d6] hover:bg-[#3244be] text-white text-xs font-semibold transition-colors"
        >
          + Tambah Barang Baru
        </Link>
      </div>

      <!-- Filter Bar -->
      <form
        @submit.prevent="handleFilter"
        class="bg-white p-4 rounded-xl border border-slate-200 flex flex-wrap items-center gap-3 justify-between"
      >
        <div class="flex flex-wrap items-center gap-3 flex-1">
          <input
            v-model="search"
            type="text"
            placeholder="Cari nama barang, merek, atau SKU..."
            class="w-full sm:w-64 rounded-xl border-slate-300 text-xs py-2 focus:border-[#3f52d6] focus:ring-[#3f52d6]"
          />
          <select
            v-model="currentFilter"
            @change="handleFilter"
            class="text-xs rounded-xl border-slate-300 py-2 focus:border-[#3f52d6] focus:ring-[#3f52d6]"
          >
            <option value="">Semua Kategori</option>
            <option v-for="cat in categories" :key="cat.id" :value="cat.id">
              {{ cat.short_title }}
            </option>
          </select>
          <select
            v-model="statusFilter"
            @change="handleFilter"
            class="text-xs rounded-xl border-slate-300 py-2 focus:border-[#3f52d6] focus:ring-[#3f52d6]"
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
            v-if="filters?.q || filters?.status || selectedCategoryId"
            @click="resetFilters"
            type="button"
            class="text-xs font-medium text-slate-600 hover:underline"
          >
            Reset
          </button>
        </div>

        <div class="text-xs text-slate-500">
          Total: <strong class="text-[#171721]">{{ products.total }}</strong> barang
        </div>
      </form>

      <!-- Products Table -->
      <div class="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full text-left text-sm text-slate-700">
            <thead class="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider border-b border-slate-200">
              <tr>
                <th scope="col" class="px-5 py-3.5">Barang &amp; SKU</th>
                <th scope="col" class="px-5 py-3.5">Kategori</th>
                <th scope="col" class="px-5 py-3.5">Merek</th>
                <th scope="col" class="px-5 py-3.5 text-right">Harga</th>
                <th scope="col" class="px-5 py-3.5 text-center">Status</th>
                <th scope="col" class="px-5 py-3.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              <tr v-if="products.data.length === 0">
                <td colspan="6" class="p-8 text-center text-xs text-slate-500">
                  Belum ada barang yang cocok dengan filter ini.
                  <Link :href="route('admin.products.create')" class="text-[#3f52d6] font-semibold hover:underline ml-1">
                    Tambah barang baru
                  </Link>
                </td>
              </tr>
              <tr v-for="prod in products.data" :key="prod.id" class="hover:bg-slate-50/80 transition-colors">
                <td class="px-5 py-4">
                  <div class="flex items-center gap-3">
                    <img
                      v-if="prod.image_url"
                      :src="prod.image_url"
                      alt=""
                      class="w-10 h-10 object-contain rounded-lg bg-slate-100 p-1 border border-slate-200 shrink-0"
                    />
                    <div class="min-w-0">
                      <div class="font-semibold text-[#171721] leading-snug">{{ prod.name }}</div>
                      <div class="text-xs font-mono text-slate-500 mt-0.5">
                        SKU: {{ prod.sku || '-' }}
                        <span v-if="prod.tkdn_percent" class="ml-2 text-emerald-700 font-semibold">TKDN {{ prod.tkdn_percent }}%</span>
                      </div>
                    </div>
                  </div>
                </td>
                <td class="px-5 py-4">
                  <span class="inline-block px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-[#3f52d6]">
                    {{ prod.category?.short_title || '-' }}
                  </span>
                </td>
                <td class="px-5 py-4 text-xs font-medium text-slate-700">
                  {{ prod.brand || '-' }}
                </td>
                <td class="px-5 py-4 text-right font-mono font-semibold text-[#171721] whitespace-nowrap">
                  {{ formatPrice(prod.price) }}
                </td>
                <td class="px-5 py-4 text-center">
                  <button
                    @click="toggleStatus(prod)"
                    type="button"
                    :class="[
                      'inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold transition-colors',
                      prod.is_active ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200' : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                    ]"
                  >
                    {{ prod.is_active ? 'Aktif' : 'Nonaktif' }}
                  </button>
                </td>
                <td class="px-5 py-4 text-right whitespace-nowrap space-x-2">
                  <Link
                    :href="route('admin.products.edit', prod.id)"
                    class="inline-flex items-center px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-[#3f52d6] hover:text-white text-xs font-semibold text-slate-700 transition-colors"
                  >
                    Edit
                  </Link>
                  <button
                    @click="deleteProduct(prod.id, prod.name)"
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

        <!-- Pagination -->
        <div v-if="products.last_page > 1" class="px-5 py-3.5 border-t border-slate-100 flex items-center justify-between text-xs">
          <Link
            v-if="products.prev_page_url"
            :href="products.prev_page_url"
            class="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 font-medium"
          >
            &larr; Sebelumnya
          </Link>
          <span v-else class="text-slate-400">Halaman Pertama</span>

          <span class="text-slate-600">
            Halaman {{ products.current_page }} dari {{ products.last_page }}
          </span>

          <Link
            v-if="products.next_page_url"
            :href="products.next_page_url"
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
