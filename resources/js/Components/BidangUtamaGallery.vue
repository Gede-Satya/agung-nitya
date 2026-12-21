<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { prefersReducedMotion, useScrollReveal } from '@/composables/useScrollReveal';

export interface BidangSlideItem {
  num: string;
  title: string;
  desc: string;
}

const props = defineProps<{
  items: BidangSlideItem[];
  eyebrow: string;
  title: string;
  subhead: string;
  introDone: boolean;
}>();

// Easy-to-replace local images for each slide
const SLIDE_IMAGES: string[] = [
  '/images/landing/bidang-01.webp',
  '/images/landing/bidang-02.webp',
  '/images/landing/bidang-03.webp',
  '/images/landing/bidang-04.webp',
];

const DESKTOP_MIN = 1024;
const LERP_FACTOR = 0.16;
const LERP_EPSILON = 0.25;

const rootRef = ref<HTMLElement | null>(null);
const trackRef = ref<HTMLElement | null>(null);
const stageRef = ref<HTMLElement | null>(null);
const viewportRef = ref<HTMLElement | null>(null);
const rowRef = ref<HTMLElement | null>(null);

const isReducedMotion = ref(false);
const isDesktopViewport = ref(false);
const isMounted = ref(false);
const progress = ref(0);
const activeSlide = ref(0);
const trackHeightPx = ref<number | null>(null);

const isDesktopPin = computed(
  () => isMounted.value && props.introDone && isDesktopViewport.value && !isReducedMotion.value,
);

const isSnapMode = computed(
  () => isMounted.value && !isDesktopViewport.value && !isReducedMotion.value,
);

const displaySlides = computed(() =>
  props.items.slice(0, 4).map((item, idx) => ({
    ...item,
    image: SLIDE_IMAGES[idx] ?? SLIDE_IMAGES[0],
  })),
);

const counterLabel = computed(() => {
  const total = String(displaySlides.value.length).padStart(2, '0');
  const current = String(activeSlide.value + 1).padStart(2, '0');
  return `${current} / ${total}`;
});

const progressScale = computed(() => {
  const total = Math.max(1, displaySlides.value.length);
  const minRatio = 1 / total;
  return Math.min(1, Math.max(minRatio, minRatio + progress.value * (1 - minRatio)));
});

const trackStyle = computed(() => {
  if (!isDesktopPin.value || trackHeightPx.value === null) return undefined;
  return { height: `${trackHeightPx.value}px` };
});

useScrollReveal(rootRef);

let maxTranslateX = 0;
let targetX = 0;
let renderedX = 0;
let lerpRafId: number | null = null;
let reducedMq: MediaQueryList | null = null;

function clamp01(val: number): number {
  return Math.min(1, Math.max(0, val));
}

function updateActiveFromProgress(p: number) {
  const count = displaySlides.value.length;
  if (count <= 1) {
    activeSlide.value = 0;
    return;
  }
  activeSlide.value = Math.min(count - 1, Math.max(0, Math.round(p * (count - 1))));
}

function applyRowTransform(x: number) {
  const row = rowRef.value;
  if (!row) return;
  row.style.transform = `translate3d(${(-x).toFixed(2)}px, 0, 0)`;
}

function stopLerpLoop() {
  if (lerpRafId !== null) {
    window.cancelAnimationFrame(lerpRafId);
    lerpRafId = null;
  }
}

function stepLerp() {
  lerpRafId = null;
  if (!isDesktopPin.value) return;

  const diff = targetX - renderedX;
  if (Math.abs(diff) > LERP_EPSILON) {
    renderedX += diff * LERP_FACTOR;
    lerpRafId = window.requestAnimationFrame(stepLerp);
  } else {
    renderedX = targetX;
  }

  applyRowTransform(renderedX);
  const p = maxTranslateX > 0 ? clamp01(renderedX / maxTranslateX) : 0;
  progress.value = p;
  updateActiveFromProgress(p);
}

function computeTargetFromScroll() {
  const track = trackRef.value;
  if (!track || maxTranslateX <= 0) {
    targetX = 0;
    return;
  }
  const rect = track.getBoundingClientRect();
  const stickyHeight = Math.max(580, window.innerHeight);
  const scrollable = Math.max(1, track.offsetHeight - stickyHeight);
  const p = clamp01(-rect.top / scrollable);
  targetX = p * maxTranslateX;
}

function measurePin(snapImmediately = false) {
  if (typeof window === 'undefined') return;
  isDesktopViewport.value = window.innerWidth >= DESKTOP_MIN;

  if (!isDesktopPin.value) {
    stopLerpLoop();
    trackHeightPx.value = null;
    maxTranslateX = 0;
    targetX = 0;
    renderedX = 0;
    if (rowRef.value) {
      rowRef.value.style.transform = '';
    }
    if (isSnapMode.value) {
      updateSnapProgress();
    } else {
      progress.value = 0;
      activeSlide.value = 0;
    }
    return;
  }

  const row = rowRef.value;
  const viewport = viewportRef.value;
  if (!row || !viewport) return;

  const overflow = Math.max(0, row.scrollWidth - viewport.clientWidth);
  maxTranslateX = overflow;
  const stickyHeight = Math.max(580, window.innerHeight);
  trackHeightPx.value = Math.round(stickyHeight + overflow * 1.15);

  nextTick(() => {
    computeTargetFromScroll();
    if (snapImmediately) {
      stopLerpLoop();
      renderedX = targetX;
      applyRowTransform(renderedX);
      const p = maxTranslateX > 0 ? clamp01(renderedX / maxTranslateX) : 0;
      progress.value = p;
      updateActiveFromProgress(p);
    } else if (lerpRafId === null && Math.abs(targetX - renderedX) > LERP_EPSILON) {
      lerpRafId = window.requestAnimationFrame(stepLerp);
    }
  });
}

function onWindowScroll() {
  if (!isDesktopPin.value) return;
  computeTargetFromScroll();
  if (lerpRafId === null && Math.abs(targetX - renderedX) > LERP_EPSILON) {
    lerpRafId = window.requestAnimationFrame(stepLerp);
  }
}

function updateSnapProgress() {
  if (!isSnapMode.value) return;
  const viewport = viewportRef.value;
  if (!viewport) return;
  const maxScroll = Math.max(0, viewport.scrollWidth - viewport.clientWidth);
  const p = maxScroll > 0 ? clamp01(viewport.scrollLeft / maxScroll) : 0;
  progress.value = p;
  updateActiveFromProgress(p);
}

function onViewportScroll() {
  if (!isSnapMode.value) return;
  updateSnapProgress();
}

function onIntroDone() {
  measurePin(true);
}

function onResize() {
  measurePin(true);
}

function onReducedChange(e: MediaQueryListEvent) {
  isReducedMotion.value = e.matches;
  nextTick(() => measurePin(true));
}

watch(
  () => props.introDone,
  () => {
    measurePin(true);
  },
  { flush: 'sync' },
);

onMounted(() => {
  isMounted.value = true;
  isReducedMotion.value = prefersReducedMotion();
  isDesktopViewport.value = window.innerWidth >= DESKTOP_MIN;

  if (typeof window.matchMedia === 'function') {
    reducedMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (typeof reducedMq.addEventListener === 'function') {
      reducedMq.addEventListener('change', onReducedChange);
    }
  }

  nextTick(() => {
    measurePin(true);
  });

  window.addEventListener('scroll', onWindowScroll, { passive: true });
  window.addEventListener('resize', onResize, { passive: true });
  window.addEventListener('mercury:intro-done', onIntroDone);
});

onBeforeUnmount(() => {
  stopLerpLoop();
  if (reducedMq && typeof reducedMq.removeEventListener === 'function') {
    reducedMq.removeEventListener('change', onReducedChange);
  }
  window.removeEventListener('scroll', onWindowScroll);
  window.removeEventListener('resize', onResize);
  window.removeEventListener('mercury:intro-done', onIntroDone);
});
</script>

<template>
  <div
    ref="rootRef"
    :class="[
      'bidang-gallery',
      {
        'is-desktop-pin': isDesktopPin,
        'is-snap-mode': isSnapMode,
        'is-intro-preview': !introDone && !isReducedMotion,
      },
    ]"
  >
    <div ref="trackRef" class="gallery-pin-track" :style="trackStyle">
      <div ref="stageRef" class="gallery-sticky-stage">
        <div class="gallery-header">
          <div class="gallery-heading-wrap">
            <span data-reveal class="gallery-eyebrow">{{ eyebrow }}</span>
            <h2 id="pilar-heading" data-reveal data-reveal-delay="60" class="gallery-title">
              {{ title }}
            </h2>
            <p data-reveal data-reveal-delay="110" class="gallery-subhead">
              {{ subhead }}
            </p>
          </div>

          <div class="gallery-meta" aria-hidden="false">
            <span class="gallery-counter">{{ counterLabel }}</span>
            <div class="gallery-progress-track" role="presentation">
              <div
                class="gallery-progress-fill"
                :style="{ transform: `scaleX(${progressScale.toFixed(4)})` }"
              ></div>
            </div>
          </div>
        </div>

        <div
          ref="viewportRef"
          class="gallery-viewport"
          aria-label="Galeri horizontal Bidang Utama"
          @scroll.passive="onViewportScroll"
        >
          <div ref="rowRef" class="gallery-slides-row">
            <article
              v-for="(slide, idx) in displaySlides"
              :key="idx"
              class="gallery-slide"
              :aria-label="`${slide.num} ${slide.title}`"
            >
              <div class="gallery-slide-copy">
                <span class="gallery-slide-num">{{ slide.num }}</span>
                <h3 class="gallery-slide-title">{{ slide.title }}</h3>
                <p class="gallery-slide-desc">{{ slide.desc }}</p>
              </div>
              <div class="gallery-slide-media">
                <img
                  :src="slide.image"
                  :alt="slide.title"
                  width="960"
                  height="720"
                  loading="lazy"
                  class="gallery-slide-img"
                />
              </div>
            </article>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.bidang-gallery {
  width: 100%;
  background: var(--brand-tint);
  color: var(--brand-text);
  border-bottom: 1px solid var(--landing-border-subtle);
}

.gallery-pin-track {
  position: relative;
  width: 100%;
}

.gallery-sticky-stage {
  width: 100%;
  padding: 64px 0;
}

.gallery-header {
  width: 100%;
  max-width: 1200px;
  margin: 0 auto 2rem;
  padding: 0 1.25rem;
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.gallery-heading-wrap {
  max-width: 720px;
}

.gallery-eyebrow {
  display: inline-block;
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--brand-primary);
  margin-bottom: 0.65rem;
}

.gallery-title {
  font-size: clamp(1.625rem, 3vw, 2.5rem);
  font-weight: 600;
  line-height: 1.15;
  letter-spacing: -0.02em;
  color: var(--brand-text);
  margin: 0 0 0.65rem;
}

.gallery-subhead {
  font-size: 0.95rem;
  line-height: 1.6;
  color: var(--landing-text-secondary);
  margin: 0;
}

.gallery-meta {
  display: none;
  align-items: center;
  gap: 1rem;
}

.gallery-counter {
  font-size: 0.8125rem;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  color: var(--brand-primary);
  white-space: nowrap;
}

.gallery-progress-track {
  flex: 1;
  min-width: 180px;
  max-width: 240px;
  height: 2px;
  border-radius: 999px;
  background: rgba(18, 110, 174, 0.16);
  overflow: hidden;
}

.gallery-progress-fill {
  width: 100%;
  height: 100%;
  background: var(--brand-primary);
  transform-origin: left center;
}

/* Default / No-JS / Reduced-motion: readable vertical list */
.gallery-viewport {
  width: 100%;
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 1.25rem;
}

.gallery-slides-row {
  display: grid;
  grid-template-columns: 1fr;
  gap: 1.5rem;
}

.gallery-slide {
  background: var(--brand-white);
  border: 1px solid var(--landing-border-subtle);
  border-radius: 20px;
  overflow: hidden;
  display: flex;
  flex-direction: column-reverse;
}

.gallery-slide-copy {
  padding: 1.5rem;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.gallery-slide-num {
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 0.06em;
  color: var(--brand-primary);
  margin-bottom: 0.65rem;
}

.gallery-slide-title {
  font-size: clamp(1.2rem, 1.8vw, 1.5rem);
  font-weight: 600;
  line-height: 1.25;
  color: var(--brand-text);
  margin: 0 0 0.6rem;
}

.gallery-slide-desc {
  font-size: 0.9375rem;
  line-height: 1.6;
  color: var(--landing-text-secondary);
  margin: 0;
}

.gallery-slide-media {
  width: 100%;
  aspect-ratio: 4 / 3;
  background: var(--brand-tint);
  overflow: hidden;
  border-bottom: 1px solid var(--landing-border-subtle);
}

.gallery-slide-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

/* Unified mobile & tablet horizontal geometry (identical during intro preview & post-intro snap) */
.bidang-gallery.is-snap-mode .gallery-sticky-stage,
.bidang-gallery.is-intro-preview .gallery-sticky-stage {
  padding: calc(70px + 1rem) 0 64px;
}

.bidang-gallery.is-snap-mode .gallery-meta,
.bidang-gallery.is-intro-preview .gallery-meta {
  display: flex;
  flex-wrap: wrap;
  flex-shrink: 0;
}

.bidang-gallery.is-snap-mode .gallery-viewport,
.bidang-gallery.is-intro-preview .gallery-viewport {
  max-width: none;
  padding: 0 1.25rem 0.5rem;
  overflow-x: auto;
  overflow-y: hidden;
  scroll-snap-type: x mandatory;
  scroll-padding-inline: 1.25rem;
  -webkit-overflow-scrolling: touch;
  scrollbar-width: none;
}

.bidang-gallery.is-intro-preview .gallery-viewport {
  overflow: hidden;
}

.bidang-gallery.is-snap-mode .gallery-viewport::-webkit-scrollbar {
  display: none;
}

.bidang-gallery.is-snap-mode .gallery-slides-row,
.bidang-gallery.is-intro-preview .gallery-slides-row {
  display: flex;
  flex-direction: row;
  gap: 1rem;
  width: max-content;
  min-width: 100%;
}

.bidang-gallery.is-snap-mode .gallery-slide,
.bidang-gallery.is-intro-preview .gallery-slide {
  flex: 0 0 min(86vw, 340px);
  scroll-snap-align: start;
}

.bidang-gallery.is-intro-preview {
  border-bottom: 0;
}

@media (min-width: 641px) and (max-width: 1023px) {
  .gallery-header {
    padding: 0 2rem;
  }
  .bidang-gallery.is-snap-mode .gallery-viewport,
  .bidang-gallery.is-intro-preview .gallery-viewport {
    padding: 0 2rem 0.5rem;
    scroll-padding-inline: 2rem;
  }
  .bidang-gallery.is-snap-mode .gallery-slide,
  .bidang-gallery.is-intro-preview .gallery-slide {
    flex: 0 0 68vw;
    max-width: 560px;
  }
}

/* Unified desktop geometry (>= 1024px): identical frame in intro preview & pinned horizontal gallery */
@media (min-width: 1024px) {
  .gallery-sticky-stage {
    padding: 96px 0;
  }

  .gallery-header {
    padding: 0 clamp(2rem, 4.5vw, 4rem);
    flex-direction: row;
    align-items: flex-end;
    justify-content: space-between;
  }

  .bidang-gallery.is-desktop-pin .gallery-sticky-stage,
  .bidang-gallery.is-intro-preview .gallery-sticky-stage {
    height: 100svh;
    min-height: 580px;
    padding: calc(70px + 1.5rem) 0 2rem;
    display: flex;
    flex-direction: column;
    justify-content: center;
    overflow: hidden;
  }

  .bidang-gallery.is-desktop-pin .gallery-sticky-stage {
    position: sticky;
    top: 0;
  }

  .bidang-gallery.is-desktop-pin .gallery-header,
  .bidang-gallery.is-intro-preview .gallery-header {
    margin-bottom: 1.5rem;
  }

  .bidang-gallery.is-desktop-pin .gallery-meta,
  .bidang-gallery.is-intro-preview .gallery-meta {
    display: flex;
    flex-shrink: 0;
  }

  .bidang-gallery.is-desktop-pin .gallery-viewport,
  .bidang-gallery.is-intro-preview .gallery-viewport {
    max-width: none;
    padding: 0 calc((100vw - min(100vw, 1200px)) / 2 + clamp(2rem, 4.5vw, 4rem));
    overflow: visible;
  }

  .bidang-gallery.is-desktop-pin .gallery-slides-row,
  .bidang-gallery.is-intro-preview .gallery-slides-row {
    display: flex;
    flex-direction: row;
    gap: 2rem;
    width: max-content;
    will-change: transform;
  }

  .bidang-gallery.is-desktop-pin .gallery-slide,
  .bidang-gallery.is-intro-preview .gallery-slide {
    flex: 0 0 min(820px, 70vw);
    max-width: none;
    display: grid;
    grid-template-columns: 0.95fr 1.15fr;
    align-items: stretch;
  }

  .bidang-gallery.is-desktop-pin .gallery-slide-copy,
  .bidang-gallery.is-intro-preview .gallery-slide-copy {
    padding: 2.25rem 2.5rem;
  }

  .bidang-gallery.is-desktop-pin .gallery-slide-media,
  .bidang-gallery.is-intro-preview .gallery-slide-media {
    aspect-ratio: 4 / 3;
    height: auto;
    border-bottom: 0;
    border-left: 1px solid var(--landing-border-subtle);
  }

  .bidang-gallery:not(.is-desktop-pin):not(.is-intro-preview) .gallery-slide {
    display: grid;
    grid-template-columns: 1fr 1.05fr;
  }

  .bidang-gallery:not(.is-desktop-pin):not(.is-intro-preview) .gallery-slide-media {
    border-bottom: 0;
    border-left: 1px solid var(--landing-border-subtle);
  }
}

/* Reduced motion: clean vertical list, no pin, no transitions */
@media (prefers-reduced-motion: reduce) {
  .gallery-pin-track {
    height: auto !important;
  }
  .gallery-sticky-stage {
    position: static !important;
    height: auto !important;
    overflow: visible !important;
    padding: 64px 0 !important;
  }
  .gallery-meta {
    display: none !important;
  }
  .gallery-viewport {
    max-width: 1200px !important;
    overflow: visible !important;
    padding: 0 1.25rem !important;
  }
  .gallery-slides-row {
    display: grid !important;
    grid-template-columns: 1fr !important;
    gap: 1.5rem !important;
    width: auto !important;
    transform: none !important;
    will-change: auto !important;
  }
  .gallery-slide {
    flex: none !important;
    width: auto !important;
  }
}
</style>
