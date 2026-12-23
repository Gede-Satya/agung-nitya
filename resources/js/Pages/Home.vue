<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue';
import { Head } from '@inertiajs/vue3';
import Lenis from 'lenis';
import NavPill from '@/Components/Awn/NavPill.vue';
import HeroScrollytelling from '@/Components/Awn/HeroScrollytelling.vue';
import ProofSection from '@/Components/Awn/ProofSection.vue';
import CatalogGallery3D from '@/Components/Awn/CatalogGallery3D.vue';
import ProcessWipe from '@/Components/Awn/ProcessWipe.vue';
import ClosingBand from '@/Components/Awn/ClosingBand.vue';
import RfqModal from '@/Components/Awn/RfqModal.vue';

defineProps<{
  categories?: unknown[];
  siteSettings?: Record<string, string>;
  latestPosts?: unknown[];
}>();

const reducedMotion = ref(false);
const rfqOpen = ref(false);
const rfqCategory = ref('');

const heroRef = ref<InstanceType<typeof HeroScrollytelling> | null>(null);
const galleryRef = ref<InstanceType<typeof CatalogGallery3D> | null>(null);
const processRef = ref<InstanceType<typeof ProcessWipe> | null>(null);
const bandRef = ref<InstanceType<typeof ClosingBand> | null>(null);

let lenis: Lenis | null = null;
let rafId = 0;
let prevScrollRestoration: ScrollRestoration | null = null;

function handleBeforeUnload() {
  window.scrollTo(0, 0);
}

function handleResize() {
  try {
    heroRef.value?.resize();
  } catch {
    // Isolate hero resize failures
  }
  try {
    galleryRef.value?.resize();
  } catch {
    // Isolate gallery resize failures
  }
}

function handleKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape' && rfqOpen.value) {
    closeRfq();
  }
}

function openRfq(category?: string) {
  rfqCategory.value = category || '';
  rfqOpen.value = true;
  lenis?.stop();
}

function closeRfq() {
  rfqOpen.value = false;
  lenis?.start();
}

function handleHeroSettled(payload: { nextY: number; carryMomentum: boolean }) {
  const { nextY, carryMomentum } = payload;

  if (lenis) {
    const remaining = carryMomentum
      ? Math.max(0, lenis.targetScroll - lenis.animatedScroll)
      : 0;

    // Stop Lenis first to kill any running animate tween before adjusting native scroll
    lenis.stop();
    window.scrollTo({ top: nextY, behavior: 'instant' as ScrollBehavior });
    lenis.resize();
    lenis.start();

    if (remaining > 16) {
      lenis.scrollTo(nextY + remaining, {
        duration: Math.min(0.85, Math.max(0.35, remaining / 900)),
      });
    }
    return;
  }

  window.scrollTo({ top: nextY, behavior: 'instant' as ScrollBehavior });
}

function handleNavigate(selector: string) {
  if (selector !== '#hero') {
    heroRef.value?.forceSettle();
  }

  const target = document.querySelector<HTMLElement>(selector);
  if (!target) return;

  if (lenis) {
    lenis.scrollTo(target, { duration: 1.1 });
  } else {
    target.scrollIntoView({ behavior: reducedMotion.value ? 'auto' : 'smooth' });
  }
}

function handleScrollToY(y: number) {
  if (lenis) {
    lenis.scrollTo(y, { duration: 1.1 });
  } else {
    window.scrollTo({ top: y, behavior: reducedMotion.value ? 'auto' : 'smooth' });
  }
}

function frame(now: number) {
  try {
    lenis?.raf(now);
  } catch {
    // Keep animation loop alive
  }
  try {
    heroRef.value?.tick(now);
  } catch {
    // Isolate hero frame errors
  }
  try {
    galleryRef.value?.tick();
  } catch {
    // Isolate gallery frame errors
  }
  try {
    processRef.value?.tick();
  } catch {
    // Isolate process frame errors
  }
  try {
    bandRef.value?.tick();
  } catch {
    // Isolate band frame errors
  }

  rafId = requestAnimationFrame(frame);
}

onMounted(() => {
  document.documentElement.classList.add('awn-home-active');
  document.body.classList.add('awn-home-active');

  reducedMotion.value = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if ('scrollRestoration' in history) {
    prevScrollRestoration = history.scrollRestoration;
    history.scrollRestoration = 'manual';
  }
  window.scrollTo(0, 0);

  if (!reducedMotion.value) {
    lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
  }

  window.addEventListener('beforeunload', handleBeforeUnload);
  window.addEventListener('resize', handleResize);
  window.addEventListener('keydown', handleKeydown);

  handleResize();

  const rawHash = window.location.hash;
  const targetSelector = rawHash === '#kontak' ? '#band' : rawHash;
  if (targetSelector && targetSelector !== '#hero') {
    const target = document.querySelector<HTMLElement>(targetSelector);
    if (target) {
      heroRef.value?.forceSettle();
      const targetTop = Math.max(0, Math.round(target.getBoundingClientRect().top + window.scrollY));
      if (lenis) {
        lenis.stop();
        window.scrollTo({ top: targetTop, behavior: 'instant' as ScrollBehavior });
        lenis.resize();
        lenis.start();
      } else {
        window.scrollTo({ top: targetTop, behavior: 'instant' as ScrollBehavior });
      }
    }
  }

  rafId = requestAnimationFrame(frame);
});

onUnmounted(() => {
  if (rafId) {
    cancelAnimationFrame(rafId);
    rafId = 0;
  }

  window.removeEventListener('beforeunload', handleBeforeUnload);
  window.removeEventListener('resize', handleResize);
  window.removeEventListener('keydown', handleKeydown);

  lenis?.start();
  lenis?.destroy();
  lenis = null;

  if (prevScrollRestoration !== null && 'scrollRestoration' in history) {
    history.scrollRestoration = prevScrollRestoration;
  }

  document.documentElement.classList.remove('awn-home-active');
  document.body.classList.remove('awn-home-active');
});
</script>

<template>
  <Head title="PT. Agung Wijaya Nitya — Solusi IT & Pengadaan Barang" />

  <div class="awn-page">
    <NavPill @navigate="handleNavigate" @open-rfq="openRfq()" />

    <main>
      <HeroScrollytelling
        ref="heroRef"
        :reduced-motion="reducedMotion"
        @navigate="handleNavigate"
        @open-rfq="openRfq()"
        @settled="handleHeroSettled"
      />

      <ProofSection />

      <CatalogGallery3D
        ref="galleryRef"
        :reduced-motion="reducedMotion"
        @open-rfq="openRfq"
        @scroll-to-y="handleScrollToY"
      />

      <ProcessWipe ref="processRef" :reduced-motion="reducedMotion" />

      <ClosingBand ref="bandRef" :reduced-motion="reducedMotion" @open-rfq="openRfq()" />
    </main>

    <RfqModal :open="rfqOpen" :initial-category="rfqCategory" @close="closeRfq" />
  </div>
</template>
