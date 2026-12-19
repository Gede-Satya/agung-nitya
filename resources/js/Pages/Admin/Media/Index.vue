<script setup lang="ts">
import { ref } from 'vue';
import { Head, Link, router, useForm } from '@inertiajs/vue3';
import AdminLayout from '@/Layouts/AdminLayout.vue';

interface MediaItem {
  id: number;
  original_name: string;
  url: string;
  mime_type: string;
  size_bytes: number;
  alt_text: string | null;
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
  media: PaginatedData<MediaItem>;
  filters: {
    q?: string;
  };
}>();

const search = ref(props.filters?.q || '');
const copiedId = ref<number | null>(null);
const editingId = ref<number | null>(null);
const altDraft = ref('');
const fileInputRef = ref<HTMLInputElement | null>(null);

const uploadForm = useForm({
  file: null as File | null,
  alt_text: '',
});

function onFileSelect(event: Event) {
  const target = event.target as HTMLInputElement;
  uploadForm.file = target.files?.[0] ?? null;
}

function submitUpload() {
  if (!uploadForm.file) return;
  uploadForm.post(route('admin.media.store'), {
    forceFormData: true,
    onSuccess: () => {
      uploadForm.reset();
      if (fileInputRef.value) {
        fileInputRef.value.value = '';
      }
    },
  });
}

function applySearch() {
  router.get(
    route('admin.media.index'),
    { q: search.value.trim() || undefined },
    { preserveState: true, replace: true }
  );
}

function startAltEdit(item: MediaItem) {
  editingId.value = item.id;
  altDraft.value = item.alt_text || '';
}

function saveAlt(item: MediaItem) {
  router.patch(
    route('admin.media.update', item.id),
    { alt_text: altDraft.value },
    {
      preserveScroll: true,
      onSuccess: () => {
        editingId.value = null;
      },
    }
  );
}

async function copyUrl(item: MediaItem) {
  try {
    await navigator.clipboard.writeText(item.url);
    copiedId.value = item.id;
    window.setTimeout(() => {
      if (copiedId.value === item.id) copiedId.value = null;
    }, 1800);
  } catch {
    prompt('Salin tautan gambar berikut:', item.url);
  }
}

function deleteMedia(item: MediaItem) {
  if (confirm(`Hapus permanen gambar "${item.original_name}" dari server?`)) {
    router.delete(route('admin.media.destroy', item.id), { preserveScroll: true });
  }
}

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
</script>

<template>
  <AdminLayout>
    <Head title="Pustaka Media CMS" />

    <template #header>
      Pustaka Media
    </template>

    <div class="space-y-6 max-w-7xl mx-auto">
      <div>
        <h2 class="text-xl font-semibold text-[#171721]">Pustaka Media &amp; Aset Gambar</h2>
        <p class="text-xs text-[#4a4a58] mt-0.5">
          Unggah gambar produk, kategori, atau artikel (maks. 5 MB) lalu salin tautannya ke formulir mana saja.
        </p>
      </div>

      <!-- Upload Card -->
      <form
        @submit.prevent="submitUpload"
        class="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4"
      >
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
          <div>
            <label class="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              File Gambar (JPG, PNG, WEBP, SVG) *
            </label>
            <input
              ref="fileInputRef"
              type="file"
              accept="image/*"
              required
              @change="onFileSelect"
              class="block w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-3.5 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-slate-900 file:text-white hover:file:bg-slate-800"
            />
            <p v-if="uploadForm.errors.file" class="text-xs text-rose-600 mt-1">{{ uploadForm.errors.file }}</p>
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              Teks Alternatif / Keterangan
            </label>
            <input
              v-model="uploadForm.alt_text"
              type="text"
              placeholder="Contoh: Server Rackmount Dell 2U"
              class="w-full rounded-xl border-slate-300 text-xs py-2 focus:border-[#3f52d6] focus:ring-[#3f52d6]"
            />
          </div>

          <div class="flex justify-end">
            <button
              type="submit"
              :disabled="!uploadForm.file || uploadForm.processing"
              class="w-full md:w-auto px-5 py-2.5 rounded-xl bg-[#3f52d6] hover:bg-[#3244be] text-white text-xs font-semibold transition-colors disabled:opacity-50"
            >
              {{ uploadForm.processing ? 'Mengunggah...' : 'Unggah ke Pustaka' }}
            </button>
          </div>
        </div>
      </form>

      <!-- Search Bar -->
      <form
        @submit.prevent="applySearch"
        class="bg-white p-4 rounded-xl border border-slate-200 flex flex-wrap items-center justify-between gap-3"
      >
        <div class="flex items-center gap-3 flex-1">
          <input
            v-model="search"
            type="text"
            placeholder="Cari nama file atau keterangan alt..."
            class="w-full sm:w-72 rounded-xl border-slate-300 text-xs py-2 focus:border-[#3f52d6] focus:ring-[#3f52d6]"
          />
          <button
            type="submit"
            class="px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800"
          >
            Cari
          </button>
        </div>
        <div class="text-xs text-slate-500">
          Total: <strong class="text-[#171721]">{{ media.total }}</strong> aset
        </div>
      </form>

      <!-- Empty State -->
      <div v-if="media.data.length === 0" class="bg-white rounded-2xl border border-slate-200 p-10 text-center text-xs text-slate-500">
        Belum ada file gambar yang tersimpan di Pustaka Media. Gunakan formulir unggah di atas untuk menambahkan aset pertama.
      </div>

      <!-- Media Grid -->
      <div v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div
          v-for="item in media.data"
          :key="item.id"
          class="bg-white rounded-xl border border-slate-200 overflow-hidden flex flex-col justify-between"
        >
          <div class="aspect-[4/3] bg-slate-50 border-b border-slate-100 p-3 flex items-center justify-center overflow-hidden">
            <img :src="item.url" :alt="item.alt_text || item.original_name" class="max-w-full max-h-full object-contain" />
          </div>

          <div class="p-4 space-y-3 flex-1 flex flex-col justify-between">
            <div class="space-y-1">
              <div class="text-xs font-semibold text-[#171721] truncate" :title="item.original_name">
                {{ item.original_name }}
              </div>
              <div class="text-[11px] text-slate-500">
                {{ formatSize(item.size_bytes) }} · {{ item.mime_type }}
              </div>

              <div v-if="editingId === item.id" class="pt-1 flex items-center gap-1.5">
                <input
                  v-model="altDraft"
                  type="text"
                  class="flex-1 rounded-lg border-slate-300 text-xs py-1 px-2"
                />
                <button
                  @click="saveAlt(item)"
                  type="button"
                  class="px-2 py-1 rounded-lg bg-[#3f52d6] text-white text-[11px] font-semibold"
                >
                  Simpan
                </button>
              </div>
              <div v-else class="text-xs text-slate-600 flex items-center justify-between gap-2 pt-1">
                <span class="truncate">{{ item.alt_text || 'Tanpa keterangan' }}</span>
                <button
                  @click="startAltEdit(item)"
                  type="button"
                  class="text-[11px] font-medium text-[#3f52d6] hover:underline shrink-0"
                >
                  Ubah Alt
                </button>
              </div>
            </div>

            <div class="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
              <button
                @click="copyUrl(item)"
                type="button"
                class="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700"
              >
                {{ copiedId === item.id ? 'Tersalin' : 'Salin URL' }}
              </button>
              <button
                @click="deleteMedia(item)"
                type="button"
                class="text-xs font-semibold text-rose-600 hover:underline"
              >
                Hapus
              </button>
            </div>
          </div>
        </div>
      </div>

      <div v-if="media.last_page > 1" class="flex items-center justify-between text-xs bg-white p-4 rounded-xl border border-slate-200">
        <Link v-if="media.prev_page_url" :href="media.prev_page_url" class="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 font-medium">
          &larr; Sebelumnya
        </Link>
        <span v-else class="text-slate-400">Halaman Pertama</span>
        <span class="text-slate-600">Halaman {{ media.current_page }} dari {{ media.last_page }}</span>
        <Link v-if="media.next_page_url" :href="media.next_page_url" class="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 font-medium">
          Berikutnya &rarr;
        </Link>
        <span v-else class="text-slate-400">Halaman Terakhir</span>
      </div>
    </div>
  </AdminLayout>
</template>
