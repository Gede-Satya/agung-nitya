<script setup lang="ts">
import { ref } from 'vue';
import { Head, useForm } from '@inertiajs/vue3';
import AdminLayout from '@/Layouts/AdminLayout.vue';

interface PilarItem {
  num: string;
  title: string;
  desc: string;
}

const props = defineProps<{
  settings: Record<string, string>;
  pilarItems: PilarItem[];
}>();

const activeTab = ref<'general' | 'hero' | 'pilar' | 'sections'>('general');

const form = useForm({
  settings: {
    company_name: props.settings.company_name ?? 'PT Agung Wijaya Nitya',
    company_tagline: props.settings.company_tagline ?? 'PROCUREMENT PARTNER - BADUNG, BALI',
    company_address: props.settings.company_address ?? 'Kabupaten Badung, Bali',
    contact_email: props.settings.contact_email ?? 'info@agungwijayanitya.com',
    contact_phone: props.settings.contact_phone ?? '',
    inaproc_url: props.settings.inaproc_url ?? 'https://katalog.inaproc.id/agung-wijaya-nitya',
    hero_badge: props.settings.hero_badge ?? 'PENYEDIA AKTIF UMKK · INAPROC LKPP',
    hero_title_line1: props.settings.hero_title_line1 ?? 'Pengadaan',
    hero_title_line2: props.settings.hero_title_line2 ?? 'Perangkat IT dan',
    hero_title_line3: props.settings.hero_title_line3 ?? 'Perlengkapan Institusi',
    hero_subhead: props.settings.hero_subhead ?? 'Dukungan untuk kebutuhan teknologi dan operasional bisnis maupun institusi.',
    hero_cta_primary: props.settings.hero_cta_primary ?? 'Minta Penawaran',
    hero_cta_secondary: props.settings.hero_cta_secondary ?? 'Buka Katalog INAPROC ↗',
    hero_bottom_note: props.settings.hero_bottom_note ?? 'PT Agung Wijaya Nitya · Kabupaten Badung, Bali · Katalog Resmi INAPROC LKPP',
    pilar_eyebrow: props.settings.pilar_eyebrow ?? 'BIDANG UTAMA',
    pilar_title: props.settings.pilar_title ?? 'Fokus layanan dan pengadaan institusi.',
    pilar_subhead: props.settings.pilar_subhead ?? 'Penyediaan infrastruktur fisik komputasi, proteksi daya, dan sarana operasional kantor instansi.',
    katalog_eyebrow: props.settings.katalog_eyebrow ?? 'KATALOG RESMI LKPP · 16 KATEGORI BARANG INTI',
    katalog_title: props.settings.katalog_title ?? 'Katalog Barang Inti & Jenis-Jenisnya.',
    katalog_subhead: props.settings.katalog_subhead ?? '',
    kontak_eyebrow: props.settings.kontak_eyebrow ?? 'Layanan Konsultasi & Pengadaan',
    kontak_title: props.settings.kontak_title ?? 'Ajukan Permintaan Pengadaan Resmi',
    kontak_subhead: props.settings.kontak_subhead ?? '',
  },
  pilar_items: (props.pilarItems?.length
    ? props.pilarItems
    : [
        { num: '01 · KOMPUTER & IT', title: 'Komputer & Perangkat IT', desc: '' },
        { num: '02 · DAYA & SERVER', title: 'Daya & Rak Server', desc: '' },
        { num: '03 · PERLENGKAPAN', title: 'Perlengkapan Institusi', desc: '' },
        { num: '04 · PEMELIHARAAN', title: 'Pemeliharaan Hardware', desc: '' },
      ]
  ).map(item => ({ ...item })),
});

function submit() {
  form.put(route('admin.settings.update'), {
    preserveScroll: true,
  });
}
</script>

<template>
  <AdminLayout>
    <Head title="Pengaturan Situs CMS" />

    <template #header>
      Pengaturan Konten Situs
    </template>

    <div class="max-w-5xl mx-auto space-y-6">
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 class="text-xl font-semibold text-[#171721]">Pengaturan Konten Halaman Utama</h2>
          <p class="text-xs text-[#4a4a58] mt-0.5">
            Ubah teks perusahaan, hero, 4 bidang utama, serta seksi katalog &amp; formulir kontak langsung dari basis data.
          </p>
        </div>
        <a
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          class="inline-flex items-center px-4 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-[#171721]"
        >
          Lihat Halaman Utama ↗
        </a>
      </div>

      <!-- Tabs -->
      <div class="flex flex-wrap gap-1.5 bg-slate-200/70 p-1 rounded-xl w-fit text-xs font-semibold">
        <button
          @click="activeTab = 'general'"
          type="button"
          :class="['px-3.5 py-2 rounded-lg transition-colors', activeTab === 'general' ? 'bg-white text-[#171721] shadow-sm' : 'text-slate-600 hover:text-[#171721]']"
        >
          Umum &amp; Kontak
        </button>
        <button
          @click="activeTab = 'hero'"
          type="button"
          :class="['px-3.5 py-2 rounded-lg transition-colors', activeTab === 'hero' ? 'bg-white text-[#171721] shadow-sm' : 'text-slate-600 hover:text-[#171721]']"
        >
          Hero &amp; CTA
        </button>
        <button
          @click="activeTab = 'pilar'"
          type="button"
          :class="['px-3.5 py-2 rounded-lg transition-colors', activeTab === 'pilar' ? 'bg-white text-[#171721] shadow-sm' : 'text-slate-600 hover:text-[#171721]']"
        >
          4 Bidang Utama
        </button>
        <button
          @click="activeTab = 'sections'"
          type="button"
          :class="['px-3.5 py-2 rounded-lg transition-colors', activeTab === 'sections' ? 'bg-white text-[#171721] shadow-sm' : 'text-slate-600 hover:text-[#171721]']"
        >
          Katalog &amp; Formulir
        </button>
      </div>

      <form @submit.prevent="submit" class="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-6">
        <!-- Tab: General -->
        <div v-show="activeTab === 'general'" class="space-y-5">
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label class="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Nama Perusahaan
              </label>
              <input v-model="form.settings.company_name" type="text" class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#3f52d6] focus:ring-1 focus:ring-[#3f52d6]" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Tagline Header
              </label>
              <input v-model="form.settings.company_tagline" type="text" class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#3f52d6] focus:ring-1 focus:ring-[#3f52d6]" />
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label class="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Domisili / Alamat
              </label>
              <input v-model="form.settings.company_address" type="text" class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#3f52d6] focus:ring-1 focus:ring-[#3f52d6]" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Email Resmi
              </label>
              <input v-model="form.settings.contact_email" type="email" class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#3f52d6] focus:ring-1 focus:ring-[#3f52d6]" />
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label class="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Nomor Telepon / WhatsApp (Opsional)
              </label>
              <input v-model="form.settings.contact_phone" type="text" placeholder="0361-xxxxxxx / 08xxxxxxxx" class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#3f52d6] focus:ring-1 focus:ring-[#3f52d6]" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Tautan Etalase INAPROC LKPP
              </label>
              <input v-model="form.settings.inaproc_url" type="url" class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#3f52d6] focus:ring-1 focus:ring-[#3f52d6]" />
            </div>
          </div>
        </div>

        <!-- Tab: Hero & CTA -->
        <div v-show="activeTab === 'hero'" class="space-y-5">
          <div>
            <label class="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              Label Atas Hero (Badge)
            </label>
            <input v-model="form.settings.hero_badge" type="text" class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#3f52d6] focus:ring-1 focus:ring-[#3f52d6]" />
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label class="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Judul Baris 1
              </label>
              <input v-model="form.settings.hero_title_line1" type="text" class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#3f52d6] focus:ring-1 focus:ring-[#3f52d6]" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Judul Baris 2
              </label>
              <input v-model="form.settings.hero_title_line2" type="text" class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#3f52d6] focus:ring-1 focus:ring-[#3f52d6]" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Judul Baris 3
              </label>
              <input v-model="form.settings.hero_title_line3" type="text" class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#3f52d6] focus:ring-1 focus:ring-[#3f52d6]" />
            </div>
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              Subjudul Hero
            </label>
            <textarea v-model="form.settings.hero_subhead" rows="2" class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#3f52d6] focus:ring-1 focus:ring-[#3f52d6]"></textarea>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label class="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Teks Tombol Utama Hero
              </label>
              <input v-model="form.settings.hero_cta_primary" type="text" class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#3f52d6] focus:ring-1 focus:ring-[#3f52d6]" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Teks Tombol Sekunder Hero
              </label>
              <input v-model="form.settings.hero_cta_secondary" type="text" class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#3f52d6] focus:ring-1 focus:ring-[#3f52d6]" />
            </div>
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              Catatan Kaki Hero
            </label>
            <input v-model="form.settings.hero_bottom_note" type="text" class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#3f52d6] focus:ring-1 focus:ring-[#3f52d6]" />
          </div>
        </div>

        <!-- Tab: 4 Bidang Utama -->
        <div v-show="activeTab === 'pilar'" class="space-y-6">
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label class="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Eyebrow Bidang Utama
              </label>
              <input v-model="form.settings.pilar_eyebrow" type="text" class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#3f52d6] focus:ring-1 focus:ring-[#3f52d6]" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Judul Seksi Bidang Utama
              </label>
              <input v-model="form.settings.pilar_title" type="text" class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#3f52d6] focus:ring-1 focus:ring-[#3f52d6]" />
            </div>
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              Subjudul Seksi Bidang Utama
            </label>
            <textarea v-model="form.settings.pilar_subhead" rows="2" class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#3f52d6] focus:ring-1 focus:ring-[#3f52d6]"></textarea>
          </div>

          <div class="space-y-4">
            <div class="text-xs font-semibold uppercase tracking-wider text-slate-500">
              4 Kartu di Dalam Layar Laptop (#pilar)
            </div>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div
                v-for="(item, idx) in form.pilar_items"
                :key="idx"
                class="p-4 rounded-xl border border-slate-200 bg-[#f4f4f6]/60 space-y-3"
              >
                <div class="text-xs font-semibold text-[#3f52d6]">Kartu {{ idx + 1 }}</div>
                <input
                  v-model="item.num"
                  type="text"
                  placeholder="Label Kecil (mis. 01 · KOMPUTER & IT)"
                  class="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold"
                />
                <input
                  v-model="item.title"
                  type="text"
                  placeholder="Judul Kartu"
                  class="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-semibold"
                />
                <textarea
                  v-model="item.desc"
                  rows="2"
                  placeholder="Deskripsi ringkas kartu"
                  class="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs"
                ></textarea>
              </div>
            </div>
          </div>
        </div>

        <!-- Tab: Katalog & Kontak -->
        <div v-show="activeTab === 'sections'" class="space-y-5">
          <div class="space-y-4 pb-5 border-b border-slate-100">
            <div class="text-xs font-semibold uppercase tracking-wider text-[#3f52d6]">Seksi Katalog 3D</div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label class="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Eyebrow Katalog</label>
                <input v-model="form.settings.katalog_eyebrow" type="text" class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm" />
              </div>
              <div>
                <label class="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Judul Katalog</label>
                <input v-model="form.settings.katalog_title" type="text" class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm" />
              </div>
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Subjudul Katalog</label>
              <textarea v-model="form.settings.katalog_subhead" rows="2" class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"></textarea>
            </div>
          </div>

          <div class="space-y-4">
            <div class="text-xs font-semibold uppercase tracking-wider text-[#3f52d6]">Seksi Formulir Pengadaan</div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label class="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Eyebrow Kontak</label>
                <input v-model="form.settings.kontak_eyebrow" type="text" class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm" />
              </div>
              <div>
                <label class="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Judul Formulir Kontak</label>
                <input v-model="form.settings.kontak_title" type="text" class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm" />
              </div>
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Subjudul Formulir Kontak</label>
              <textarea v-model="form.settings.kontak_subhead" rows="2" class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"></textarea>
            </div>
          </div>
        </div>

        <div class="pt-4 border-t border-slate-100 flex items-center justify-end">
          <button
            type="submit"
            :disabled="form.processing"
            class="px-6 py-2.5 rounded-xl bg-[#3f52d6] hover:bg-[#3244be] text-white text-sm font-semibold transition-colors disabled:opacity-50"
          >
            {{ form.processing ? 'Menyimpan...' : 'Simpan Semua Pengaturan' }}
          </button>
        </div>
      </form>
    </div>
  </AdminLayout>
</template>
