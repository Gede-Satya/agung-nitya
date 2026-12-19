<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { Link, usePage } from '@inertiajs/vue3';

const page = usePage();
const showingSidebar = ref(false);
const dismissedFlash = ref<string | null>(null);

const newInquiriesCount = computed(() => {
  return (page.props as any).adminCounts?.newInquiries ?? 0;
});

const flashSuccess = computed(() => {
  const msg = (page.props as any).flash?.success as string | undefined;
  return msg && msg !== dismissedFlash.value ? msg : null;
});

const flashError = computed(() => {
  const msg = (page.props as any).flash?.error as string | undefined;
  return msg && msg !== dismissedFlash.value ? msg : null;
});

watch(
  () => [(page.props as any).flash?.success, (page.props as any).flash?.error],
  () => {
    dismissedFlash.value = null;
  }
);

function roleLabel(role?: string) {
  if (role === 'super_admin') return 'Super Admin';
  if (role === 'editor') return 'Editor';
  return 'Administrator';
}
</script>

<template>
  <div class="min-h-screen bg-[#f4f4f6] flex flex-col md:flex-row text-[#171721] font-sans antialiased">
    <!-- Mobile Header -->
    <header class="md:hidden bg-[#171721] text-white px-4 py-3 flex items-center justify-between border-b border-white/10">
      <Link :href="route('admin.dashboard')" class="flex items-center gap-2.5">
        <img
          src="/images/logo-awn-transparent.png"
          alt="Logo"
          class="w-8 h-8 rounded-lg bg-white/10 p-1 object-contain"
        />
        <span class="font-semibold text-sm tracking-tight">CMS Agung Nitya</span>
      </Link>
      <button
        @click="showingSidebar = !showingSidebar"
        type="button"
        class="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/10"
        aria-label="Buka Navigasi"
      >
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>
    </header>

    <!-- Mobile Backdrop -->
    <div
      v-if="showingSidebar"
      @click="showingSidebar = false"
      class="fixed inset-0 z-40 bg-black/50 md:hidden"
    />

    <!-- Sidebar Navigation (Onyx #171721) -->
    <aside
      :class="[
        'fixed md:sticky top-0 inset-y-0 left-0 z-50 h-screen w-64 bg-[#171721] text-slate-200 flex flex-col shrink-0 transition-transform duration-200 ease-in-out md:translate-x-0 border-r border-white/10',
        showingSidebar ? 'translate-x-0 shadow-2xl' : '-translate-x-full'
      ]"
    >
      <!-- Brand Header -->
      <div class="px-5 py-4 border-b border-white/10 flex items-center justify-between">
        <Link :href="route('admin.dashboard')" class="flex items-center gap-3 min-w-0">
          <img
            src="/images/logo-awn-transparent.png"
            alt="Logo Agung Wijaya Nitya"
            class="w-9 h-9 rounded-xl bg-white/10 p-1 object-contain shrink-0"
          />
          <div class="min-w-0">
            <div class="font-semibold text-sm text-white leading-tight truncate">Agung Wijaya Nitya</div>
            <div class="text-[11px] text-slate-400 font-medium truncate">Panel CMS &amp; Katalog</div>
          </div>
        </Link>
        <button @click="showingSidebar = false" type="button" class="md:hidden text-slate-400 hover:text-white px-1">
          ✕
        </button>
      </div>

      <!-- Navigation Links -->
      <nav class="flex-1 px-3 py-4 space-y-5 overflow-y-auto" aria-label="Menu CMS">
        <div>
          <div class="px-3 mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
            Ikhtisar
          </div>
          <Link
            :href="route('admin.dashboard')"
            :class="[
              'flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors',
              route().current('admin.dashboard')
                ? 'bg-[#3f52d6] text-white'
                : 'text-slate-300 hover:bg-white/5 hover:text-white'
            ]"
          >
            <svg class="w-4 h-4 shrink-0 opacity-85" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
            </svg>
            Dashboard
          </Link>
        </div>

        <div class="space-y-1">
          <div class="px-3 mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
            Katalog &amp; Pengadaan
          </div>
          <Link
            :href="route('admin.categories.index')"
            :class="[
              'flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors',
              route().current('admin.categories.*')
                ? 'bg-[#3f52d6] text-white'
                : 'text-slate-300 hover:bg-white/5 hover:text-white'
            ]"
          >
            <svg class="w-4 h-4 shrink-0 opacity-85" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
            </svg>
            Kategori Barang
          </Link>

          <Link
            :href="route('admin.products.index')"
            :class="[
              'flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors',
              route().current('admin.products.*')
                ? 'bg-[#3f52d6] text-white'
                : 'text-slate-300 hover:bg-white/5 hover:text-white'
            ]"
          >
            <svg class="w-4 h-4 shrink-0 opacity-85" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
            </svg>
            Produk &amp; Spesifikasi
          </Link>

          <Link
            :href="route('admin.inquiries.index')"
            :class="[
              'flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors',
              route().current('admin.inquiries.*')
                ? 'bg-[#3f52d6] text-white'
                : 'text-slate-300 hover:bg-white/5 hover:text-white'
            ]"
          >
            <span class="flex items-center gap-3">
              <svg class="w-4 h-4 shrink-0 opacity-85" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
              </svg>
              Permintaan Masuk
            </span>
            <span
              v-if="newInquiriesCount > 0"
              class="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-rose-500 text-white"
            >
              {{ newInquiriesCount }}
            </span>
          </Link>
        </div>

        <div class="space-y-1">
          <div class="px-3 mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
            Konten CMS
          </div>
          <Link
            :href="route('admin.posts.index')"
            :class="[
              'flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors',
              route().current('admin.posts.*')
                ? 'bg-[#3f52d6] text-white'
                : 'text-slate-300 hover:bg-white/5 hover:text-white'
            ]"
          >
            <svg class="w-4 h-4 shrink-0 opacity-85" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            Artikel &amp; Berita
          </Link>

          <Link
            :href="route('admin.media.index')"
            :class="[
              'flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors',
              route().current('admin.media.*')
                ? 'bg-[#3f52d6] text-white'
                : 'text-slate-300 hover:bg-white/5 hover:text-white'
            ]"
          >
            <svg class="w-4 h-4 shrink-0 opacity-85" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            Pustaka Media
          </Link>

          <Link
            :href="route('admin.settings.index')"
            :class="[
              'flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors',
              route().current('admin.settings.*')
                ? 'bg-[#3f52d6] text-white'
                : 'text-slate-300 hover:bg-white/5 hover:text-white'
            ]"
          >
            <svg class="w-4 h-4 shrink-0 opacity-85" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            Pengaturan Situs
          </Link>
        </div>

        <div class="space-y-1">
          <div class="px-3 mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
            Sistem
          </div>
          <Link
            :href="route('admin.users.index')"
            :class="[
              'flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors',
              route().current('admin.users.*')
                ? 'bg-[#3f52d6] text-white'
                : 'text-slate-300 hover:bg-white/5 hover:text-white'
            ]"
          >
            <svg class="w-4 h-4 shrink-0 opacity-85" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
            </svg>
            Pengguna Admin
          </Link>

          <Link
            :href="route('profile.edit')"
            :class="[
              'flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors',
              route().current('profile.edit')
                ? 'bg-[#3f52d6] text-white'
                : 'text-slate-300 hover:bg-white/5 hover:text-white'
            ]"
          >
            <svg class="w-4 h-4 shrink-0 opacity-85" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
            Profil Saya
          </Link>

          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            class="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-emerald-400 hover:bg-white/5"
          >
            <svg class="w-4 h-4 shrink-0 opacity-85" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
            </svg>
            Lihat Web Publik ↗
          </a>
        </div>
      </nav>

      <!-- User Profile & Logout -->
      <div class="p-3 border-t border-white/10 bg-black/20">
        <div class="flex items-center justify-between gap-2 px-2 py-1.5">
          <div class="min-w-0">
            <div class="text-xs font-semibold text-white truncate">{{ page.props.auth.user.name }}</div>
            <div class="text-[11px] text-slate-400 truncate">
              {{ roleLabel((page.props.auth.user as any).role) }}
            </div>
          </div>
          <Link
            :href="route('logout')"
            method="post"
            as="button"
            class="p-2 text-slate-400 hover:text-rose-400 rounded-lg hover:bg-white/5 transition-colors shrink-0"
            title="Keluar dari CMS"
            aria-label="Keluar dari CMS"
          >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
          </Link>
        </div>
      </div>
    </aside>

    <!-- Main Content Area -->
    <div class="flex-1 flex flex-col min-w-0">
      <div class="bg-white border-b border-slate-200 px-6 py-4 hidden md:flex items-center justify-between">
        <h1 class="text-base font-semibold text-[#171721]">
          <slot name="header">Panel CMS</slot>
        </h1>
        <div class="flex items-center gap-3 text-xs text-[#4a4a58]">
          <Link href="/artikel" target="_blank" class="hover:text-[#3f52d6] transition-colors">
            Halaman Artikel Publik
          </Link>
          <span class="text-slate-300">|</span>
          <span>Basis Data: <strong class="font-semibold text-[#171721]">Terhubung</strong></span>
        </div>
      </div>

      <!-- Flash Messages -->
      <div v-if="flashSuccess" class="mx-4 md:mx-6 mt-4 px-4 py-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm flex items-center justify-between">
        <span>{{ flashSuccess }}</span>
        <button @click="dismissedFlash = flashSuccess" type="button" class="text-emerald-700 hover:text-emerald-950 font-semibold px-2">
          ✕
        </button>
      </div>

      <div v-if="flashError" class="mx-4 md:mx-6 mt-4 px-4 py-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-900 text-sm flex items-center justify-between">
        <span>{{ flashError }}</span>
        <button @click="dismissedFlash = flashError" type="button" class="text-rose-700 hover:text-rose-950 font-semibold px-2">
          ✕
        </button>
      </div>

      <main class="flex-1 p-4 md:p-6 lg:p-8">
        <slot />
      </main>
    </div>
  </div>
</template>
