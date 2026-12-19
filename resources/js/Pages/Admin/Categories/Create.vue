<script setup lang="ts">
import { Head, Link, useForm } from '@inertiajs/vue3';
import AdminLayout from '@/Layouts/AdminLayout.vue';
import ImageUploadField from '@/Components/Admin/ImageUploadField.vue';

const props = defineProps<{
  nextOrderNum: number;
}>();

const form = useForm({
  short_title: '',
  title: '',
  subtitle: '',
  description: '',
  theme: 'navy',
  cover_image: '',
  cover_file: null as File | null,
  order_num: props.nextOrderNum || 1,
  is_active: true,
  sub_types_text: '',
});

function submit() {
  const summaryArray = form.sub_types_text
    .split('\n')
    .map(s => s.trim())
    .filter(s => s.length > 0);

  form
    .transform(data => ({
      short_title: data.short_title,
      title: data.title,
      subtitle: data.subtitle,
      description: data.description,
      theme: data.theme,
      cover_image: data.cover_image,
      cover_file: data.cover_file,
      order_num: data.order_num,
      is_active: data.is_active,
      sub_types_summary: summaryArray,
    }))
    .post(route('admin.categories.store'), {
      forceFormData: Boolean(form.cover_file),
    });
}
</script>

<template>
  <AdminLayout>
    <Head title="Tambah Kategori Baru" />

    <template #header>
      Tambah Kategori Barang
    </template>

    <div class="max-w-4xl mx-auto space-y-6">
      <div>
        <Link
          :href="route('admin.categories.index')"
          class="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#171721]"
        >
          &larr; Kembali ke Daftar Kategori
        </Link>
      </div>

      <div class="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8">
        <form @submit.prevent="submit" class="space-y-6">
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label class="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Nama Singkat (Label 3D) *
              </label>
              <input
                v-model="form.short_title"
                type="text"
                required
                placeholder="Contoh: Kamera & Visual"
                class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#3f52d6] focus:ring-1 focus:ring-[#3f52d6]"
              />
              <p v-if="form.errors.short_title" class="text-xs text-rose-600 mt-1">{{ form.errors.short_title }}</p>
            </div>

            <div>
              <label class="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Nomor Urutan *
              </label>
              <input
                v-model.number="form.order_num"
                type="number"
                min="1"
                max="999"
                required
                class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#3f52d6] focus:ring-1 focus:ring-[#3f52d6]"
              />
              <p v-if="form.errors.order_num" class="text-xs text-rose-600 mt-1">{{ form.errors.order_num }}</p>
            </div>
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              Judul Lengkap Kategori *
            </label>
            <input
              v-model="form.title"
              type="text"
              required
              placeholder="Contoh: Kamera & Dokumentasi Visual"
              class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#3f52d6] focus:ring-1 focus:ring-[#3f52d6]"
            />
            <p v-if="form.errors.title" class="text-xs text-rose-600 mt-1">{{ form.errors.title }}</p>
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              Subjudul / Ringkasan
            </label>
            <input
              v-model="form.subtitle"
              type="text"
              class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#3f52d6] focus:ring-1 focus:ring-[#3f52d6]"
            />
            <p v-if="form.errors.subtitle" class="text-xs text-rose-600 mt-1">{{ form.errors.subtitle }}</p>
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              Deskripsi Lengkap
            </label>
            <textarea
              v-model="form.description"
              rows="3"
              class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#3f52d6] focus:ring-1 focus:ring-[#3f52d6]"
            ></textarea>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label class="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Tema Warna Kartu *
              </label>
              <select
                v-model="form.theme"
                class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#3f52d6] focus:ring-1 focus:ring-[#3f52d6]"
              >
                <option value="crimson">Crimson (Merah Marun)</option>
                <option value="navy">Navy (Biru Gelap)</option>
                <option value="gold">Gold (Emas / Kuning)</option>
                <option value="charcoal">Charcoal (Hitam Abu)</option>
                <option value="bronze">Bronze (Cokelat Tembaga)</option>
                <option value="slate">Slate (Abu Kebiruan)</option>
              </select>
            </div>

            <ImageUploadField
              label="Gambar Sampul Kartu"
              v-model="form.cover_image"
              v-model:fileValue="form.cover_file"
              :error="form.errors.cover_file || form.errors.cover_image"
            />
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              Daftar Jenis-Jenis Barang (1 baris per jenis)
            </label>
            <textarea
              v-model="form.sub_types_text"
              rows="4"
              class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-mono focus:border-[#3f52d6] focus:ring-1 focus:ring-[#3f52d6]"
              placeholder="Camcorder Profesional 4K&#10;Kamera Mirrorless & DSLR"
            ></textarea>
          </div>

          <div class="flex items-center gap-3">
            <input
              v-model="form.is_active"
              id="create_cat_active"
              type="checkbox"
              class="w-4 h-4 rounded text-[#3f52d6] focus:ring-[#3f52d6] border-slate-300"
            />
            <label for="create_cat_active" class="text-sm font-medium text-slate-700 select-none">
              Tampilkan kategori ini pada etalase dan slider 3D
            </label>
          </div>

          <div class="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
            <Link
              :href="route('admin.categories.index')"
              class="px-5 py-2.5 rounded-xl border border-slate-300 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Batal
            </Link>
            <button
              type="submit"
              :disabled="form.processing"
              class="px-6 py-2.5 rounded-xl bg-[#3f52d6] hover:bg-[#3244be] text-white text-sm font-semibold transition-colors disabled:opacity-50"
            >
              Simpan Kategori
            </button>
          </div>
        </form>
      </div>
    </div>
  </AdminLayout>
</template>
