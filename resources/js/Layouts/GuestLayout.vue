<script setup lang="ts">
import { Link } from '@inertiajs/vue3';
</script>

<template>
  <div class="min-h-screen flex flex-col items-center justify-center bg-[#f4f4f6] px-4 py-10 text-[#171721]">
    <div class="mb-6 flex flex-col items-center text-center">
      <Link href="/" class="flex items-center gap-3">
        <img
          src="/images/logo-awn-transparent.png"
          alt="Logo PT Agung Wijaya Nitya"
          class="h-12 w-12 rounded-xl bg-[#171721] p-1.5 object-contain"
        />
        <div class="text-left">
          <div class="text-base font-semibold tracking-tight text-[#171721]">PT Agung Wijaya Nitya</div>
          <div class="text-xs font-medium text-[#4a4a58]">Content Management System</div>
        </div>
      </Link>
    </div>

    <div class="w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white px-6 py-7 shadow-sm sm:px-8">
      <slot />
    </div>

    <div class="mt-6 text-center text-xs text-slate-500">
      <Link href="/" class="hover:text-[#3f52d6] transition-colors">
        &larr; Kembali ke Halaman Publik
      </Link>
    </div>
  </div>
</template>
