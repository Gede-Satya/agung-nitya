<script setup lang="ts">
import { onMounted, onUnmounted, reactive, ref } from 'vue';
import { Link } from '@inertiajs/vue3';
import SvgArtworks from './SvgArtworks.vue';
import { PROJECTS } from './data';

const props = defineProps<{
  reducedMotion: boolean;
}>();

const emit = defineEmits<{
  (e: 'openRfq', category: string): void;
  (e: 'scrollToY', y: number): void;
}>();

const galleryEl = ref<HTMLElement | null>(null);
const sectionHeight = ref(3600);
const activeIdx = ref(0);
const progressPct = ref(0);

const slideTransforms = reactive<string[]>(PROJECTS.map(() => 'translate3d(0px, 0, 0)'));
const cardTransforms = reactive<string[]>(PROJECTS.map(() => 'perspective(1200px) rotateY(0deg)'));
const cardOrigins = reactive<string[]>(PROJECTS.map(() => '50% 50%'));
const textOpacities = reactive<number[]>(PROJECTS.map((_, i) => (i === 0 ? 1 : 0.12)));

const displayTitles = reactive<Array<[string, string]>>(
  PROJECTS.map((p) => [p.titleLines[0], p.titleLines[1]]),
);
const failedImages = reactive<Record<number, boolean>>({});

const SCRAMBLE_CHARS = '!<>-_\\/[]{}=+*^?#ABCDEFGHIJKLMNOPQRSTUVWXYZ';
let scrambleRafId = 0;

let vw = 1440;
let vh = 900;
let isMobile = false;
let pitch = 1152;
let travel = 3456;
let lastClampedP = -1;

function clamp(v: number, min = 0, max = 1): number {
  return Math.max(min, Math.min(max, v));
}

function resize() {
  vw = window.innerWidth;
  vh = window.innerHeight;
  isMobile = vw <= 820 || vh > vw;
  pitch = isMobile ? vw : vw * 0.8;
  travel = pitch * 3;
  sectionHeight.value = Math.round(vh + (isMobile ? travel * 1.1 : travel));
  lastClampedP = -1;
  applyProgress(clamp(progressPct.value / 100));
}

function applyProgress(p: number) {
  progressPct.value = p * 100;
  const x = -p * travel;
  const rest = isMobile ? vw * 0.5 : vw * 0.63;

  for (let i = 0; i < PROJECTS.length; i++) {
    const slideX = i * pitch + x;
    slideTransforms[i] = `translate3d(${slideX.toFixed(1)}px, 0, 0)`;

    const cardCenterX = slideX + rest;
    const d = (cardCenterX - rest) / Math.max(1, vw);
    const rot = props.reducedMotion ? 0 : clamp(d < 0 ? d * 120 : d * 70, -62, 32);

    cardOrigins[i] = d < 0 ? '100% 50%' : '0% 50%';
    cardTransforms[i] = `perspective(${Math.round(vw * 0.9)}px) rotateY(${rot.toFixed(2)}deg)`;
    textOpacities[i] = clamp(1 - Math.abs(slideX / Math.max(1, pitch)) * 0.9, 0.12, 1);
  }
}

function runScramble(slideIndex: number) {
  if (props.reducedMotion) return;
  if (scrambleRafId) cancelAnimationFrame(scrambleRafId);

  const target = PROJECTS[slideIndex].titleLines;
  const start = performance.now();
  const duration = 720;
  let lastGlyphUpdate = 0;
  let cachedGlyphs: [string[], string[]] = [[], []];

  const step = (now: number) => {
    const t = clamp((now - start) / duration);
    const eased = 1 - Math.pow(1 - t, 2);
    const refreshGlyphs = now - lastGlyphUpdate >= 42 || lastGlyphUpdate === 0;
    if (refreshGlyphs) {
      lastGlyphUpdate = now;
    }

    const out: [string, string] = ['', ''];

    for (let li = 0; li < 2; li++) {
      const text = target[li];
      let built = '';
      for (let ci = 0; ci < text.length; ci++) {
        const ch = text[ci];
        if (ch === ' ' || eased >= (ci + 1) / Math.max(1, text.length) || t >= 1) {
          built += ch;
        } else {
          if (refreshGlyphs || !cachedGlyphs[li][ci]) {
            cachedGlyphs[li][ci] = SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)];
          }
          built += cachedGlyphs[li][ci];
        }
      }
      out[li] = built;
    }

    displayTitles[slideIndex] = out;

    if (t < 1) {
      scrambleRafId = requestAnimationFrame(step);
    } else {
      displayTitles[slideIndex] = [target[0], target[1]];
      scrambleRafId = 0;
    }
  };

  scrambleRafId = requestAnimationFrame(step);
}

function tick() {
  const el = galleryEl.value;
  if (!el) return;

  const rect = el.getBoundingClientRect();
  const scrollable = Math.max(1, rect.height - vh);
  const p = clamp(-rect.top / scrollable);

  if (rect.bottom < -50 || rect.top > vh + 50) {
    const edge = rect.top > 0 ? 0 : 1;
    if (Math.abs(lastClampedP - edge) > 0.001) {
      lastClampedP = edge;
      applyProgress(edge);
    }
    return;
  }

  lastClampedP = p;
  applyProgress(p);

  if (rect.top <= vh * 0.5 && rect.bottom >= vh * 0.5) {
    const idx = Math.round(p * 3);
    if (idx !== activeIdx.value) {
      activeIdx.value = idx;
      runScramble(idx);
    }
  }
}

function stepSlide(delta: number) {
  const el = galleryEl.value;
  if (!el) return;
  const targetIdx = clamp(activeIdx.value + delta, 0, PROJECTS.length - 1);
  const galleryTop = window.scrollY + el.getBoundingClientRect().top;
  const scrollable = Math.max(1, sectionHeight.value - vh);
  const targetY = galleryTop + (targetIdx / 3) * scrollable;
  emit('scrollToY', targetY);
}

onMounted(() => {
  resize();
});

onUnmounted(() => {
  if (scrambleRafId) {
    cancelAnimationFrame(scrambleRafId);
    scrambleRafId = 0;
  }
});

defineExpose({ tick, resize });
</script>

<template>
  <section
    id="gallery"
    ref="galleryEl"
    class="awn-gallery"
    :style="{ height: `${sectionHeight}px` }"
  >
    <div class="stick">
      <div class="track">
        <article
          v-for="(project, i) in PROJECTS"
          :key="project.indexLabel"
          class="slide"
          :style="{ transform: slideTransforms[i] }"
        >
          <div class="slide-text" :style="{ opacity: textOpacities[i] }">
            <div class="eyebrow">Kategori {{ project.indexLabel }}</div>
            <h3>
              <span>{{ displayTitles[i][0] }}</span>
              <span>{{ displayTitles[i][1] }}</span>
            </h3>
            <hr />
            <div class="eyebrow">Kanal / Layanan</div>
            <div class="val">{{ project.channelLabel }}</div>
            <p>{{ project.description }}</p>
            <div class="slide-actions">
              <button
                type="button"
                class="rfq-trigger"
                @click="emit('openRfq', project.categoryValue)"
              >
                Ajukan RFQ →
              </button>
              <Link href="/katalog" class="catalog-link">
                Lihat Semua Katalog
              </Link>
            </div>
          </div>

          <div
            class="slide-card"
            :style="{
              transformOrigin: cardOrigins[i],
              transform: cardTransforms[i],
            }"
          >
            <img
              v-if="!failedImages[i]"
              :src="project.imageSrc"
              :alt="project.imageAlt"
              class="slide-photo"
              loading="eager"
              decoding="async"
              @error="failedImages[i] = true"
            />
            <div v-if="!failedImages[i]" class="slide-photo-vignette" aria-hidden="true"></div>
            <SvgArtworks v-else :variant="project.artworkKey" />
          </div>
        </article>
      </div>

      <button
        type="button"
        class="nav-arrow prev"
        aria-label="Slide sebelumnya"
        :disabled="activeIdx === 0"
        @click="stepSlide(-1)"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <polyline points="15 18 9 12 15 6" />
        </svg>
      </button>

      <button
        type="button"
        class="nav-arrow next"
        aria-label="Slide berikutnya"
        :disabled="activeIdx === PROJECTS.length - 1"
        @click="stepSlide(1)"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <polyline points="9 18 15 12 9 6" />
        </svg>
      </button>

      <div class="progress-rail" aria-hidden="true">
        <div class="progress-fill" :style="{ width: `${progressPct.toFixed(2)}%` }"></div>
      </div>
    </div>
  </section>
</template>
