<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue';
import { PROOF_STATS } from './data';

const proofEl = ref<HTMLElement | null>(null);
const isIn = ref(false);
let observer: IntersectionObserver | null = null;

onMounted(() => {
  if (!proofEl.value) return;

  if (typeof IntersectionObserver === 'undefined') {
    isIn.value = true;
    return;
  }

  observer = new IntersectionObserver(
    (entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        isIn.value = true;
        observer?.disconnect();
        observer = null;
      }
    },
    { threshold: 0.25 },
  );

  observer.observe(proofEl.value);
});

onUnmounted(() => {
  observer?.disconnect();
  observer = null;
});
</script>

<template>
  <section id="proof" ref="proofEl" class="awn-proof" :class="{ 'is-in': isIn }">
    <div class="top">
      <h2 class="rv">
        <span class="ln"><span>Terdaftar resmi,</span></span>
        <span class="ln dim">
          <span>dan siap <span :style="{ color: 'var(--acc)' }">mendukung.</span></span>
        </span>
      </h2>
      <p class="proof-desc">
        Fokus pada pengadaan barang dan implementasi sistem IT umum bagi instansi pemerintah maupun sektor swasta — mengedepankan legalitas, pajak tertib, dan dukungan berkelanjutan.
      </p>
    </div>

    <div class="stats">
      <div
        v-for="(stat, k) in PROOF_STATS"
        :key="stat.label"
        class="stat-cell"
        :style="{ transitionDelay: `${k * 0.12 + 0.22}s` }"
      >
        <div class="stat-val">{{ stat.value }}</div>
        <div class="stat-lbl">{{ stat.label }}</div>
      </div>
    </div>
  </section>
</template>
