<script setup lang="ts">
import { Head, Link, useForm } from '@inertiajs/vue3';
import AdminLayout from '@/Layouts/AdminLayout.vue';
import ImageUploadField from '@/Components/Admin/ImageUploadField.vue';

const form = useForm({
  title: '',
  slug: '',
  category: 'Panduan Pengadaan',
  excerpt: '',
  content: '',
  cover_image: '',
  cover_file: null as File | null,
  status: 'published' as 'draft' | 'published' | 'archived',
});

function submit() {
  form.post(route('admin.posts.store'), {
    forceFormData: Boolean(form.cover_file),
  });
}
</script>

<template>
  <AdminLayout>
    <Head title="Tulis Artikel Baru" />

    <template #header>
      Tulis Artikel Baru
    </template>

    <div class="max-w-4xl mx-auto space-y-6">
      <div>
        <Link
          :href="route('admin.posts.index')"
          class="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#171721]"
        >
          &larr; Kembali ke Daftar Artikel
        </Link>
      </div>

      <div class="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8">
        <form @submit.prevent="submit" class="space-y-6">
          <div>
            <label class="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              Judul Artikel *
            </label>
            <input
              v-model="form.title"
              type="text"
              required
              placeholder="Contoh: Spesifikasi Standar UPS Rackmount untuk Ruang Server Instansi"
              class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#3f52d6] focus:ring-1 focus:ring-[#3f52d6]"
            />
            <p v-if="form.errors.title" class="text-xs text-rose-600 mt-1">{{ form.errors.title }}</p>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div>
              <label class="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Slug URL (Opsional)
              </label>
              <input
                v-model="form.slug"
                type="text"
                placeholder="otomatis-dari-judul"
                class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-mono focus:border-[#3f52d6] focus:ring-1 focus:ring-[#3f52d6]"
              />
            </div>

            <div>
              <label class="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Topik / Kategori *
              </label>
              <input
                v-model="form.category"
                type="text"
                required
                class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#3f52d6] focus:ring-1 focus:ring-[#3f52d6]"
              />
            </div>

            <div>
              <label class="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Status Publikasi *
              </label>
              <select
                v-model="form.status"
                class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#3f52d6] focus:ring-1 focus:ring-[#3f52d6]"
              >
                <option value="published">Terbit (Publik)</option>
                <option value="draft">Draf (Disembunyikan)</option>
                <option value="archived">Diarsipkan</option>
              </select>
            </div>
          </div>

          <ImageUploadField
            label="Gambar Sampul Artikel"
            v-model="form.cover_image"
            v-model:fileValue="form.cover_file"
            placeholder="/images/card-server-storage.jpg"
            :error="form.errors.cover_file || form.errors.cover_image"
          />

          <div>
            <label class="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              Ringkasan Singkat (Excerpt)
            </label>
            <textarea
              v-model="form.excerpt"
              rows="2"
              placeholder="Ringkasan 1-2 kalimat yang tampil pada kartu pratinjau artikel..."
              class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#3f52d6] focus:ring-1 focus:ring-[#3f52d6]"
            ></textarea>
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              Isi Lengkap Artikel *
            </label>
            <textarea
              v-model="form.content"
              rows="10"
              required
              placeholder="Tulis isi artikel atau informasi pengadaan secara lengkap..."
              class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm leading-relaxed focus:border-[#3f52d6] focus:ring-1 focus:ring-[#3f52d6]"
            ></textarea>
            <p v-if="form.errors.content" class="text-xs text-rose-600 mt-1">{{ form.errors.content }}</p>
          </div>

          <div class="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
            <Link
              :href="route('admin.posts.index')"
              class="px-5 py-2.5 rounded-xl border border-slate-300 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Batal
            </Link>
            <button
              type="submit"
              :disabled="form.processing"
              class="px-6 py-2.5 rounded-xl bg-[#3f52d6] hover:bg-[#3244be] text-white text-sm font-semibold transition-colors disabled:opacity-50"
            >
              Simpan Artikel
            </button>
          </div>
        </form>
      </div>
    </div>
  </AdminLayout>
</template>
