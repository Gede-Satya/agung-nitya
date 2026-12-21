<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { prefersReducedMotion, useScrollReveal } from '@/composables/useScrollReveal';

interface AlurStage {
  num: string;
  title: string;
  desc: string;
  image: string;
}

// Easy-to-replace local images for each procurement stage
const STAGES: AlurStage[] = [
  {
    num: '01',
    title: 'Konsultasi',
    desc: 'Menyampaikan kebutuhan perangkat, jumlah unit, dan spesifikasi teknis sesuai kebutuhan operasional instansi.',
    image: '/images/landing/alur-01.webp',
  },
  {
    num: '02',
    title: 'Penawaran',
    desc: 'Penyusunan rincian penawaran resmi serta penyesuaian referensi produk yang tersedia pada Katalog Elektronik INAPROC.',
    image: '/images/landing/alur-02.webp',
  },
  {
    num: '03',
    title: 'Pengiriman',
    desc: 'Penyiapan unit, pemeriksaan kelengkapan fisik, dan pengiriman ke lokasi instansi sesuai kesepakatan pengadaan.',
    image: '/images/landing/alur-03.webp',
  },
  {
    num: '04',
    title: 'Pemeliharaan',
    desc: 'Dukungan pemeliharaan teknis perangkat keras untuk menjaga keandalan operasional perangkat kerja.',
    image: '/images/landing/alur-04.webp',
  },
];

const sectionRef = ref<HTMLElement | null>(null);
const stageRefs = ref<HTMLElement[]>([]);
const activeIndex = ref(0);
const prevIndex = ref(0);
const wipeSeq = ref(0);
const isReducedMotion = ref(false);
const isEnhanced = ref(false);

useScrollReveal(sectionRef);

let stageObserver: IntersectionObserver | null = null;
let reducedMq: MediaQueryList | null = null;

function setStageRef(el: unknown, idx: number) {
  if (el instanceof HTMLElement) {
    stageRefs.value[idx] = el;
  }
}

function selectStage(idx: number) {
  if (idx === activeIndex.value || idx < 0 || idx >= STAGES.length) return;
  prevIndex.value = activeIndex.value;
  activeIndex.value = idx;
  if (!isReducedMotion.value) {
    wipeSeq.value += 1;
  }
}

function setupObserver() {
  if (stageObserver) {
    stageObserver.disconnect();
    stageObserver = null;
  }
  if (isReducedMotion.value || typeof IntersectionObserver === 'undefined') {
    return;
  }

  stageObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const rawIdx = (entry.target as HTMLElement).dataset.stageIndex;
        const idx = rawIdx !== undefined ? Number(rawIdx) : -1;
        if (Number.isInteger(idx) && idx >= 0 && idx < STAGES.length) {
          selectStage(idx);
        }
      }
    },
    {
      rootMargin: '-32% 0px -48% 0px',
      threshold: 0.1,
    },
  );

  stageRefs.value.forEach((el) => {
    if (el) stageObserver?.observe(el);
  });
}

function onReducedChange(e: MediaQueryListEvent) {
  isReducedMotion.value = e.matches;
  isEnhanced.value = !e.matches;
  setupObserver();
}

onMounted(() => {
  isReducedMotion.value = prefersReducedMotion();
  isEnhanced.value = !isReducedMotion.value;
  if (typeof window.matchMedia === 'function') {
    reducedMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (typeof reducedMq.addEventListener === 'function') {
      reducedMq.addEventListener('change', onReducedChange);
    }
  }
  setupObserver();
});

onBeforeUnmount(() => {
  if (stageObserver) {
    stageObserver.disconnect();
    stageObserver = null;
  }
  if (reducedMq && typeof reducedMq.removeEventListener === 'function') {
    reducedMq.removeEventListener('change', onReducedChange);
  }
});
</script>

<template>
  <section
    id="alur-pengadaan"
    ref="sectionRef"
    :class="['alur-section', { 'is-enhanced': isEnhanced }]"
    aria-labelledby="alur-heading"
  >
    <div class="alur-container">
      <div class="alur-header">
        <span data-reveal class="alur-eyebrow">ALUR PENGADAAN</span>
        <h2 id="alur-heading" data-reveal data-reveal-delay="60" class="alur-title">
          Tahapan proses pengadaan instansi.
        </h2>
        <p data-reveal data-reveal-delay="110" class="alur-subhead">
          Ringkasan alur kerja dari penyampaian kebutuhan awal hingga dukungan pemeliharaan perangkat keras.
        </p>
      </div>

      <div class="alur-layout">
        <!-- Left column: 4 stages (on mobile/reduced-motion each stage shows its photo above text) -->
        <div class="alur-steps">
          <div
            v-for="(stage, idx) in STAGES"
            :key="stage.num"
            :ref="(el) => setStageRef(el, idx)"
            :data-stage-index="idx"
            :class="['alur-step', { 'is-active': activeIndex === idx }]"
          >
            <div class="alur-step-inline-media">
              <img
                :src="stage.image"
                :alt="`Tahap ${stage.num}: ${stage.title}`"
                width="960"
                height="720"
                loading="lazy"
                class="alur-img"
              />
            </div>

            <button
              type="button"
              class="alur-step-btn"
              :aria-current="activeIndex === idx ? 'step' : undefined"
              @click="selectStage(idx)"
              @focus="selectStage(idx)"
            >
              <span class="alur-step-num" data-reveal>TAHAP {{ stage.num }}</span>
              <h3 class="alur-step-title" data-reveal data-reveal-delay="50">
                {{ stage.title }}
              </h3>
              <p class="alur-step-desc" data-reveal data-reveal-delay="90">
                {{ stage.desc }}
              </p>
            </button>
          </div>
        </div>

        <!-- Right column: Sticky photo frame on desktop with 360ms clip-path wipe -->
        <div class="alur-sticky-col" aria-hidden="true">
          <div class="alur-sticky-frame">
            <img
              :src="STAGES[prevIndex].image"
              alt=""
              width="960"
              height="720"
              class="alur-img alur-img-base"
            />
            <img
              :key="`${activeIndex}-${wipeSeq}`"
              :src="STAGES[activeIndex].image"
              alt=""
              width="960"
              height="720"
              :class="['alur-img alur-img-top', { 'is-wiping': wipeSeq > 0 && !isReducedMotion }]"
            />
          </div>
          <div class="alur-sticky-caption">
            <span class="alur-caption-num">{{ STAGES[activeIndex].num }} / 04</span>
            <span class="alur-caption-title">{{ STAGES[activeIndex].title }}</span>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.alur-section {
  width: 100%;
  background: var(--brand-white);
  color: var(--brand-text);
  border-bottom: 1px solid var(--landing-border-subtle);
  padding: 64px 0;
}

.alur-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 1.25rem;
}

.alur-header {
  max-width: 720px;
  margin-bottom: 2.5rem;
}

.alur-eyebrow {
  display: inline-block;
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--brand-primary);
  margin-bottom: 0.65rem;
}

.alur-title {
  font-size: clamp(1.625rem, 3vw, 2.5rem);
  font-weight: 600;
  line-height: 1.15;
  letter-spacing: -0.02em;
  color: var(--brand-text);
  margin: 0 0 0.65rem;
}

.alur-subhead {
  font-size: 0.95rem;
  line-height: 1.6;
  color: var(--landing-text-secondary);
  margin: 0;
}

.alur-layout {
  display: grid;
  grid-template-columns: 1fr;
  gap: 2rem;
}

.alur-steps {
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.alur-step {
  scroll-margin-top: 96px;
  background: var(--brand-white);
  border: 1px solid var(--landing-border-subtle);
  border-radius: 20px;
  overflow: hidden;
}

.alur-step-inline-media {
  width: 100%;
  aspect-ratio: 4 / 3;
  background: var(--brand-tint);
  border-bottom: 1px solid var(--landing-border-subtle);
  overflow: hidden;
}

.alur-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.alur-step-btn {
  width: 100%;
  text-align: left;
  background: transparent;
  border: 0;
  padding: 1.5rem;
  cursor: pointer;
  display: flex;
  flex-direction: column;
}

.alur-step-btn:focus-visible {
  outline: 2px solid var(--brand-primary);
  outline-offset: -3px;
  border-radius: 16px;
}

.alur-step-num {
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 0.08em;
  color: var(--brand-primary);
  margin-bottom: 0.5rem;
}

.alur-step-title {
  font-size: clamp(1.25rem, 1.9vw, 1.625rem);
  font-weight: 600;
  line-height: 1.25;
  color: var(--brand-text);
  margin: 0 0 0.55rem;
}

.alur-step-desc {
  font-size: 0.95rem;
  line-height: 1.65;
  color: var(--landing-text-secondary);
  margin: 0;
}

.alur-sticky-col {
  display: none;
}

@media (min-width: 641px) {
  .alur-container {
    padding: 0 2rem;
  }
}

/* Desktop 2-column sticky layout (only when JS is active and motion allowed) */
@media (min-width: 1024px) {
  .alur-section {
    padding: 96px 0;
  }

  .alur-container {
    padding: 0 clamp(2rem, 4.5vw, 4rem);
  }

  .alur-header {
    margin-bottom: 3.5rem;
  }

  .alur-section.is-enhanced .alur-layout {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1.05fr);
    gap: 4rem;
    align-items: start;
  }

  .alur-section.is-enhanced .alur-steps {
    gap: 1.5rem;
  }

  .alur-section.is-enhanced .alur-step {
    border: 0;
    border-left: 3px solid var(--landing-border-subtle);
    border-radius: 0;
    background: transparent;
    overflow: visible;
    transition: border-color 0.25s ease;
  }

  .alur-section.is-enhanced .alur-step.is-active {
    border-left-color: var(--brand-primary);
  }

  .alur-section.is-enhanced .alur-step-inline-media {
    display: none;
  }

  .alur-section.is-enhanced .alur-step-btn {
    min-height: 210px;
    justify-content: center;
    padding: 2rem 1.5rem 2rem 2rem;
  }

  .alur-section.is-enhanced .alur-step-num {
    color: var(--landing-text-secondary);
    transition: color 0.25s ease;
  }

  .alur-section.is-enhanced .alur-step.is-active .alur-step-num {
    color: var(--brand-primary);
  }

  .alur-section.is-enhanced .alur-step-title {
    color: var(--landing-text-secondary);
    transition: color 0.25s ease;
  }

  .alur-section.is-enhanced .alur-step.is-active .alur-step-title {
    color: var(--brand-text);
  }

  .alur-section.is-enhanced .alur-sticky-col {
    display: block;
    position: sticky;
    top: 108px;
  }

  .alur-sticky-frame {
    position: relative;
    width: 100%;
    aspect-ratio: 4 / 3;
    border-radius: 20px;
    overflow: hidden;
    border: 1px solid var(--landing-border-subtle);
    background: var(--brand-tint);
  }

  .alur-img-base,
  .alur-img-top {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
  }

  .alur-img-top.is-wiping {
    animation: alurClipWipe 360ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
  }

  .alur-sticky-caption {
    margin-top: 0.9rem;
    display: flex;
    align-items: center;
    gap: 0.75rem;
    font-size: 0.875rem;
  }

  .alur-caption-num {
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    color: var(--brand-primary);
  }

  .alur-caption-title {
    font-weight: 500;
    color: var(--landing-text-secondary);
  }
}

@keyframes alurClipWipe {
  from {
    clip-path: inset(100% 0 0 0);
  }
  to {
    clip-path: inset(0 0 0 0);
  }
}

/* Reduced motion: vertical list, photo above text, no sticky, no wipe */
@media (prefers-reduced-motion: reduce) {
  .alur-layout {
    grid-template-columns: 1fr !important;
    gap: 2rem !important;
  }
  .alur-sticky-col {
    display: none !important;
  }
  .alur-step {
    border: 1px solid var(--landing-border-subtle) !important;
    border-radius: 20px !important;
    overflow: hidden !important;
  }
  .alur-step-inline-media {
    display: block !important;
  }
  .alur-step-btn {
    min-height: 0 !important;
    padding: 1.5rem !important;
  }
  .alur-step-num {
    color: var(--brand-primary) !important;
  }
  .alur-step-title {
    color: var(--brand-text) !important;
  }
  .alur-img-top.is-wiping {
    animation: none !important;
    clip-path: none !important;
  }
}
</style>
