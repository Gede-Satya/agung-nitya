<script setup lang="ts">
import { reactive, ref } from 'vue';
import { Head, Link, router } from '@inertiajs/vue3';
import AdminLayout from '@/Layouts/AdminLayout.vue';

interface InquiryItem {
  id: number;
  name: string;
  agency_name: string | null;
  email: string;
  phone: string | null;
  service_needed: string | null;
  message: string;
  status: 'new' | 'read' | 'followed_up' | 'archived';
  admin_notes: string | null;
  created_at: string;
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
  inquiries: PaginatedData<InquiryItem>;
  currentStatus: string | null;
  searchQuery?: string;
  statusCounts: {
    all: number;
    new: number;
    read: number;
    followed_up: number;
    archived: number;
  };
}>();

const search = ref(props.searchQuery || '');
const notesDraft = reactive<Record<number, string>>({});

for (const item of props.inquiries.data) {
  notesDraft[item.id] = item.admin_notes || '';
}

function applySearch() {
  router.get(
    route('admin.inquiries.index'),
    {
      status: props.currentStatus || undefined,
      q: search.value.trim() || undefined,
    },
    { preserveState: true, replace: true }
  );
}

function updateInquiry(item: InquiryItem, newStatus: InquiryItem['status']) {
  router.patch(
    route('admin.inquiries.status', item.id),
    {
      status: newStatus,
      admin_notes: notesDraft[item.id] ?? item.admin_notes ?? '',
    },
    { preserveScroll: true }
  );
}

function saveNotesOnly(item: InquiryItem) {
  updateInquiry(item, item.status);
}

function deleteInquiry(id: number) {
  if (confirm('Apakah Anda yakin ingin menghapus pesan ini?')) {
    router.delete(route('admin.inquiries.destroy', id), { preserveScroll: true });
  }
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function statusText(status: InquiryItem['status']) {
  if (status === 'new') return 'Pesan Baru';
  if (status === 'followed_up') return 'Selesai';
  if (status === 'archived') return 'Diarsipkan';
  return 'Dibaca';
}
</script>

<template>
  <AdminLayout>
    <Head title="Kotak Masuk Permintaan Klien" />

    <template #header>
      Pesan &amp; Permintaan Pengadaan
    </template>

    <div class="space-y-6 max-w-7xl mx-auto">
      <div class="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h2 class="text-xl font-semibold text-[#171721]">Kotak Masuk Permintaan</h2>
          <p class="text-xs text-[#4a4a58] mt-0.5">
            Pesan pengadaan dari formulir publik beserta catatan tindak lanjut internal admin.
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-1.5 bg-slate-200/70 p-1 rounded-xl text-xs font-semibold">
          <Link
            :href="route('admin.inquiries.index', search ? { q: search } : {})"
            :class="['px-3 py-1.5 rounded-lg transition-colors', !currentStatus ? 'bg-white text-[#171721] shadow-sm' : 'text-slate-600 hover:text-[#171721]']"
          >
            Semua ({{ statusCounts.all }})
          </Link>
          <Link
            :href="route('admin.inquiries.index', { status: 'new', q: search || undefined })"
            :class="['px-3 py-1.5 rounded-lg transition-colors', currentStatus === 'new' ? 'bg-white text-rose-700 shadow-sm' : 'text-slate-600 hover:text-[#171721]']"
          >
            Baru ({{ statusCounts.new }})
          </Link>
          <Link
            :href="route('admin.inquiries.index', { status: 'read', q: search || undefined })"
            :class="['px-3 py-1.5 rounded-lg transition-colors', currentStatus === 'read' ? 'bg-white text-[#171721] shadow-sm' : 'text-slate-600 hover:text-[#171721]']"
          >
            Dibaca ({{ statusCounts.read }})
          </Link>
          <Link
            :href="route('admin.inquiries.index', { status: 'followed_up', q: search || undefined })"
            :class="['px-3 py-1.5 rounded-lg transition-colors', currentStatus === 'followed_up' ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-600 hover:text-[#171721]']"
          >
            Ditindaklanjuti ({{ statusCounts.followed_up }})
          </Link>
          <Link
            :href="route('admin.inquiries.index', { status: 'archived', q: search || undefined })"
            :class="['px-3 py-1.5 rounded-lg transition-colors', currentStatus === 'archived' ? 'bg-white text-slate-700 shadow-sm' : 'text-slate-600 hover:text-[#171721]']"
          >
            Arsip ({{ statusCounts.archived }})
          </Link>
        </div>
      </div>

      <!-- Search Bar -->
      <form
        @submit.prevent="applySearch"
        class="bg-white p-4 rounded-xl border border-slate-200 flex flex-wrap items-center justify-between gap-3"
      >
        <div class="flex items-center gap-3 flex-1">
          <input
            v-model="search"
            type="text"
            placeholder="Cari nama pengirim, instansi, email, atau isi pesan..."
            class="w-full sm:w-80 rounded-xl border-slate-300 text-xs py-2 focus:border-[#3f52d6] focus:ring-[#3f52d6]"
          />
          <button
            type="submit"
            class="px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800"
          >
            Cari
          </button>
        </div>
        <div class="text-xs text-slate-500">
          Menampilkan <strong class="text-[#171721]">{{ inquiries.total }}</strong> pesan
        </div>
      </form>

      <!-- List -->
      <div class="space-y-4">
        <div v-if="inquiries.data.length === 0" class="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-500 text-xs">
          Tidak ada pesan permintaan pada filter status ini.
        </div>

        <div
          v-for="item in inquiries.data"
          :key="item.id"
          class="bg-white rounded-2xl border border-slate-200 p-6 space-y-4"
        >
          <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-slate-100 pb-3">
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 rounded-xl bg-blue-50 text-[#3f52d6] flex items-center justify-center font-bold text-sm shrink-0">
                {{ item.name.charAt(0).toUpperCase() }}
              </div>
              <div>
                <div class="font-semibold text-[#171721] text-sm sm:text-base flex flex-wrap items-center gap-2">
                  <span>{{ item.name }}</span>
                  <span
                    :class="[
                      'text-[10px] uppercase tracking-wider font-bold px-2 py-0.5 rounded-full',
                      item.status === 'new'
                        ? 'bg-rose-100 text-rose-700'
                        : item.status === 'followed_up'
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-slate-100 text-slate-600'
                    ]"
                  >
                    {{ statusText(item.status) }}
                  </span>
                </div>
                <div class="text-xs text-slate-500 mt-0.5">
                  {{ item.agency_name || 'Instansi / Perusahaan Umum' }} · {{ item.email }} · Telp: {{ item.phone || '-' }}
                  <span v-if="item.service_needed"> · Bidang: {{ item.service_needed }}</span>
                </div>
              </div>
            </div>

            <div class="text-xs text-slate-400">
              {{ formatDate(item.created_at) }}
            </div>
          </div>

          <div class="text-sm text-slate-700 whitespace-pre-line leading-relaxed bg-[#f4f4f6] p-4 rounded-xl border border-slate-200/70">
            {{ item.message }}
          </div>

          <!-- Internal Admin Notes -->
          <div class="space-y-2">
            <label class="block text-[11px] font-semibold text-slate-600 uppercase tracking-wider">
              Catatan Tindak Lanjut Admin
            </label>
            <div class="flex flex-col sm:flex-row gap-2">
              <textarea
                v-model="notesDraft[item.id]"
                rows="2"
                placeholder="Catat nomor penawaran, tanggal dihubungi, atau detail tindak lanjut..."
                class="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-xs focus:border-[#3f52d6] focus:ring-1 focus:ring-[#3f52d6]"
              ></textarea>
              <button
                @click="saveNotesOnly(item)"
                type="button"
                class="self-start sm:self-end px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold shrink-0"
              >
                Simpan Catatan
              </button>
            </div>
          </div>

          <div class="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
            <div class="flex flex-wrap items-center gap-2">
              <span class="text-xs font-semibold text-slate-500">Ubah Status:</span>
              <button
                v-if="item.status !== 'followed_up'"
                @click="updateInquiry(item, 'followed_up')"
                type="button"
                class="px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-xs font-semibold"
              >
                Tandai Sudah Dihubungi
              </button>
              <button
                v-if="item.status === 'new'"
                @click="updateInquiry(item, 'read')"
                type="button"
                class="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 text-xs font-semibold"
              >
                Tandai Dibaca
              </button>
              <button
                v-if="item.status !== 'archived'"
                @click="updateInquiry(item, 'archived')"
                type="button"
                class="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-600 hover:bg-slate-200 text-xs font-semibold"
              >
                Arsipkan
              </button>
            </div>

            <button
              @click="deleteInquiry(item.id)"
              type="button"
              class="text-xs font-semibold text-rose-600 hover:underline p-1"
            >
              Hapus Pesan
            </button>
          </div>
        </div>
      </div>

      <div v-if="inquiries.last_page > 1" class="flex items-center justify-between text-xs bg-white p-4 rounded-xl border border-slate-200">
        <Link v-if="inquiries.prev_page_url" :href="inquiries.prev_page_url" class="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 font-medium">
          &larr; Sebelumnya
        </Link>
        <span v-else class="text-slate-400">Halaman Pertama</span>
        <span class="text-slate-600">Halaman {{ inquiries.current_page }} dari {{ inquiries.last_page }}</span>
        <Link v-if="inquiries.next_page_url" :href="inquiries.next_page_url" class="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 font-medium">
          Berikutnya &rarr;
        </Link>
        <span v-else class="text-slate-400">Halaman Terakhir</span>
      </div>
    </div>
  </AdminLayout>
</template>
