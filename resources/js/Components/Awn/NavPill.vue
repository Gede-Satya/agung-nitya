<script setup lang="ts">
import { AWN_LOGO_IMAGE } from './data';

defineEmits<{
  (e: 'navigate', target: string): void;
  (e: 'openRfq'): void;
}>();
</script>

<template>
  <nav class="awn-nav" aria-label="Navigasi utama">
    <a
      href="#hero"
      class="awn-nav-brand"
      aria-label="PT. Agung Wijaya Nitya"
      @click.prevent="$emit('navigate', '#hero')"
    >
      <span class="awn-nav-logo-wrap">
        <img
          :src="AWN_LOGO_IMAGE"
          alt="Logo PT. Agung Wijaya Nitya"
          class="awn-nav-logo"
        />
      </span>
    </a>

    <a href="#process" class="awn-nav-link" @click.prevent="$emit('navigate', '#process')">Proses</a>
    <a href="#proof" class="awn-nav-link" @click.prevent="$emit('navigate', '#proof')">Layanan</a>
    <a href="#gallery" class="awn-nav-link" @click.prevent="$emit('navigate', '#gallery')">Katalog</a>
    <a href="#band" class="awn-nav-link" @click.prevent="$emit('navigate', '#band')">Kontak</a>

    <button type="button" class="awn-nav-cta" @click="$emit('openRfq')">
      Minta Penawaran
    </button>
  </nav>
</template>
