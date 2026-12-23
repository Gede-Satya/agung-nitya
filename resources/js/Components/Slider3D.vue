<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, computed, watch, nextTick } from "vue";
import { router } from "@inertiajs/vue3";

export interface CategoryItem {
  id: number;
  slug: string;
  order_label: string;
  short_title: string;
  title: string;
  subtitle: string | null;
  description: string | null;
  theme?: string;
  cover_image: string | null;
  icon_svg?: string | null;
  sub_types_summary: string[] | null;
  order_num?: number;
  products?: any[];
}

const props = defineProps<{
  categories: CategoryItem[];
}>();

const emit = defineEmits<{
  (e: "active-change", category: CategoryItem, index: number): void;
}>();

const wrapperRef = ref<HTMLElement | null>(null);
const stageRef = ref<HTMLElement | null>(null);
const trackRef = ref<HTMLElement | null>(null);
const activeIndex = ref(0);

const N = computed(() => props.categories.length);
const isRing = computed(() => N.value >= 6);
const effectiveSlots = computed(() => (isRing.value ? N.value : 14));
const angleStep = computed(() => 360 / effectiveSlots.value);

let currentAngle = 0;
let targetAngle = 0;
let velocity = 0;
let isDragging = false;
let didDrag = false;
let isHovered = false;
let isFocused = false;
let isStepping = false;
let prefersReduced = false;
let lastAnimTime = 0;
let lastRenderedAngle = Number.NaN;
let lastRenderedWidth = 0;
let startX = 0;
let startY = 0;
let lastX = 0;
let dragMovedPx = 0;
let animFrameId: number | null = null;

function getViewportMetrics(): {
  cardW: number;
  gap: number;
  offsetZ: number;
  perspective: number;
} {
  const w = typeof window === "undefined" ? 1280 : window.innerWidth;
  if (w <= 480) return { cardW: 236, gap: 24, offsetZ: 210, perspective: 340 };
  if (w <= 768) return { cardW: 264, gap: 28, offsetZ: 260, perspective: 410 };
  if (w <= 1024) return { cardW: 280, gap: 30, offsetZ: 280, perspective: 440 };
  return { cardW: 296, gap: 32, offsetZ: 310, perspective: 480 };
}

function getRadius(): number {
  const { cardW, gap } = getViewportMetrics();
  const count = effectiveSlots.value;
  return Math.round((cardW + gap) / (2 * Math.tan(Math.PI / count)));
}

function getCardBaseAngle(index: number): number {
  if (isRing.value) {
    return index * angleStep.value;
  }
  return (index - (N.value - 1) / 2) * angleStep.value;
}

function clampArcAngle(angle: number): number {
  if (isRing.value) return angle;
  const maxAngle = ((Math.max(1, N.value) - 1) / 2) * angleStep.value;
  return Math.max(-maxAngle, Math.min(maxAngle, angle));
}

function normalizeAngle(a: number): number {
  let val = a % 360;
  if (val < 0) val += 360;
  return val;
}

function renderCylinder(force = false) {
  if (!trackRef.value || !N.value) return;
  const w = typeof window === "undefined" ? 1280 : window.innerWidth;
  if (
    !force &&
    Math.abs(currentAngle - lastRenderedAngle) <= 0.0005 &&
    w === lastRenderedWidth
  ) {
    return;
  }

  lastRenderedAngle = currentAngle;
  lastRenderedWidth = w;

  const { cardW, offsetZ, perspective } = getViewportMetrics();
  const cards = trackRef.value.children;
  const radius = getRadius();
  const step = angleStep.value;

  if (stageRef.value) {
    stageRef.value.style.perspective = `${perspective}px`;
    stageRef.value.style.perspectiveOrigin = "50% 50%";
  }

  const maxSafeOffsetZ = perspective + radius * Math.cos((82 * Math.PI) / 180) - cardW / 2 - 120;
  const safeOffsetZ = Math.min(offsetZ, maxSafeOffsetZ);

  for (let i = 0; i < cards.length; i++) {
    const card = cards[i] as HTMLElement;
    const cardAngle = getCardBaseAngle(i);
    const rawTheta = (cardAngle + currentAngle) % 360;
    const theta = isRing.value ? ((rawTheta + 540) % 360) - 180 : cardAngle + currentAngle;
    const absTheta = Math.abs(theta);

    if (absTheta > 82) {
      card.style.opacity = "0";
      card.style.pointerEvents = "none";
      card.style.visibility = "hidden";
      card.style.zIndex = "0";
      card.style.transform = "translate3d(0px, 0px, -2000px)";
      card.setAttribute("aria-hidden", "true");
      card.tabIndex = -1;
    } else {
      const rad = (theta * Math.PI) / 180;
      const worldX = radius * Math.sin(rad);
      const worldZ = safeOffsetZ - radius * Math.cos(rad);
      const depth = perspective - worldZ;

      card.style.transform = `translate3d(${worldX.toFixed(2)}px, 0px, ${worldZ.toFixed(2)}px) rotateY(${(-theta).toFixed(2)}deg)`;
      card.style.visibility = "visible";
      card.removeAttribute("aria-hidden");
      card.style.pointerEvents = "auto";
      card.tabIndex = 0;
      card.style.zIndex = String(Math.max(1, Math.round(1200 - depth)));
      card.style.opacity = absTheta <= 74 ? "1" : Math.max(0, (82 - absTheta) / 8).toFixed(2);
    }
  }

  let nextIdx = 0;
  if (isRing.value) {
    const norm = normalizeAngle(-currentAngle);
    const rawIdx = Math.round(norm / step) % N.value;
    nextIdx = (rawIdx + N.value) % N.value;
  } else {
    nextIdx = Math.max(
      0,
      Math.min(N.value - 1, Math.round(-currentAngle / step + (N.value - 1) / 2)),
    );
  }

  const changed = nextIdx !== activeIndex.value;
  activeIndex.value = nextIdx;
  if ((changed || force) && props.categories[nextIdx]) {
    emit("active-change", props.categories[nextIdx], nextIdx);
  }
}

function animate(now = performance.now()) {
  const dt = lastAnimTime ? Math.min(0.05, Math.max(0, (now - lastAnimTime) / 1000)) : 0.016;
  lastAnimTime = now;

  if (isDragging) {
    currentAngle = clampArcAngle(currentAngle + velocity);
    velocity *= 0.88;
    targetAngle = currentAngle;
  } else if (isStepping) {
    const diff = targetAngle - currentAngle;
    if (Math.abs(diff) > 0.02) {
      currentAngle = clampArcAngle(currentAngle + diff * 0.14);
    } else {
      currentAngle = clampArcAngle(targetAngle);
      isStepping = false;
    }
  } else if (Math.abs(velocity) > 0.01) {
    currentAngle = clampArcAngle(currentAngle + velocity);
    velocity *= 0.92;
    targetAngle = currentAngle;
  } else {
    velocity = 0;
    if (isRing.value && !isHovered && !isFocused && !prefersReduced) {
      currentAngle -= 5.5 * dt;
      targetAngle = currentAngle;
    }
  }

  renderCylinder();
  animFrameId = requestAnimationFrame(animate);
}

function onMouseEnter() {
  isHovered = true;
}

function onMouseLeave() {
  isHovered = false;
}

function onFocusIn() {
  isFocused = true;
}

function onFocusOut(e: FocusEvent) {
  if (!wrapperRef.value?.contains(e.relatedTarget as Node | null)) {
    isFocused = false;
  }
}

function onPointerDown(e: PointerEvent) {
  if (e.pointerType === "mouse" && e.button !== 0) return;
  isDragging = true;
  isStepping = false;
  didDrag = false;
  startX = e.clientX;
  startY = e.clientY;
  lastX = e.clientX;
  dragMovedPx = 0;
  velocity = 0;
}

function onPointerMove(e: PointerEvent) {
  if (!isDragging) return;
  const deltaX = e.clientX - lastX;
  lastX = e.clientX;
  dragMovedPx = Math.max(
    dragMovedPx,
    Math.hypot(e.clientX - startX, e.clientY - startY),
  );
  if (dragMovedPx >= 10) {
    didDrag = true;
  }

  const factor = 360 / (getRadius() * 2 * Math.PI);
  currentAngle = clampArcAngle(currentAngle + deltaX * factor * 1.15);
  velocity = deltaX * factor * 0.45;
  targetAngle = currentAngle;
}

function onPointerUp() {
  if (!isDragging) return;
  isDragging = false;

  window.setTimeout(() => {
    didDrag = false;
  }, 50);
}

function rotateToIndex(index: number) {
  if (!N.value) return;
  const clampedIdx = Math.max(0, Math.min(N.value - 1, index));
  velocity = 0;
  isStepping = true;

  if (!isRing.value) {
    targetAngle = clampArcAngle(-getCardBaseAngle(clampedIdx));
    return;
  }

  const targetBase = -clampedIdx * angleStep.value;
  const diff = (((targetBase - currentAngle) % 360) + 540) % 360 - 180;
  targetAngle = currentAngle + diff;
}

function stepPrev() {
  if (!N.value) return;
  velocity = 0;
  isStepping = true;
  targetAngle = clampArcAngle(targetAngle + angleStep.value);
}

function stepNext() {
  if (!N.value) return;
  velocity = 0;
  isStepping = true;
  targetAngle = clampArcAngle(targetAngle - angleStep.value);
}

function onStageKeyDown(e: KeyboardEvent) {
  if (e.key === "ArrowLeft") {
    e.preventDefault();
    stepPrev();
  } else if (e.key === "ArrowRight") {
    e.preventDefault();
    stepNext();
  }
}

function onCardClick(e: MouseEvent, cat: CategoryItem) {
  if (didDrag) {
    e.preventDefault();
    return;
  }

  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
    return;
  }

  e.preventDefault();
  router.visit(`/katalog/${cat.slug}`);
}

function onResize() {
  renderCylinder(true);
}

watch(
  () => props.categories.map((c) => c.id).join(","),
  () => {
    currentAngle = 0;
    targetAngle = 0;
    velocity = 0;
    isStepping = false;
    activeIndex.value = 0;
    lastRenderedAngle = Number.NaN;
    nextTick(() => renderCylinder(true));
  },
);

onMounted(() => {
  prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  renderCylinder(true);
  animFrameId = requestAnimationFrame(animate);
  window.addEventListener("resize", onResize);
  window.addEventListener("pointermove", onPointerMove);
  window.addEventListener("pointerup", onPointerUp);
  window.addEventListener("pointercancel", onPointerUp);
});

onBeforeUnmount(() => {
  if (animFrameId) cancelAnimationFrame(animFrameId);
  window.removeEventListener("resize", onResize);
  window.removeEventListener("pointermove", onPointerMove);
  window.removeEventListener("pointerup", onPointerUp);
  window.removeEventListener("pointercancel", onPointerUp);
});

defineExpose({ rotateToIndex, stepPrev, stepNext });
</script>

<template>
  <div
    ref="wrapperRef"
    aria-label="Karusel kategori produk LKPP. Geser atau gunakan tombol panah untuk memutar, lalu klik kartu untuk membuka halaman produk."
    class="c3d-wrapper relative w-full overflow-hidden select-none py-4 sm:py-6 cursor-grab active:cursor-grabbing focus:outline-none"
    style="touch-action: pan-y"
    @pointerdown="onPointerDown"
    @mouseenter="onMouseEnter"
    @mouseleave="onMouseLeave"
    @focusin="onFocusIn"
    @focusout="onFocusOut"
    @keydown="onStageKeyDown"
  >
    <button
      v-if="categories.length > 1"
      type="button"
      aria-label="Kategori sebelumnya"
      class="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full border border-white/20 bg-[#0B1220]/80 text-[#F1F5F9] hover:border-[#3B82F6] hover:bg-[#0F1A2E] flex items-center justify-center transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B1220]"
      @pointerdown.stop
      @click.stop="stepPrev"
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <polyline points="15 18 9 12 15 6" />
      </svg>
    </button>

    <button
      v-if="categories.length > 1"
      type="button"
      aria-label="Kategori berikutnya"
      class="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full border border-white/20 bg-[#0B1220]/80 text-[#F1F5F9] hover:border-[#3B82F6] hover:bg-[#0F1A2E] flex items-center justify-center transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B1220]"
      @pointerdown.stop
      @click.stop="stepNext"
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <polyline points="9 18 15 12 9 6" />
      </svg>
    </button>

    <!-- Single-camera 3D Concave Cylindrical Gallery Stage -->
    <div
      ref="stageRef"
      class="c3d-stage relative mx-auto h-[320px] sm:h-[390px] md:h-[450px] lg:h-[490px] w-full flex items-center justify-center pointer-events-none"
    >
      <div
        ref="trackRef"
        class="c3d-cards-track relative w-full h-full flex items-center justify-center pointer-events-none"
        style="transform-style: preserve-3d;"
      >
        <a
          v-for="(cat, idx) in categories"
          :key="cat.id"
          :href="`/katalog/${cat.slug}`"
          draggable="false"
          :class="[
            'c3d-card absolute w-[236px] sm:w-[264px] md:w-[280px] lg:w-[296px] h-[300px] sm:h-[330px] md:h-[350px] lg:h-[365px] rounded-2xl bg-[var(--landing-surface)] border border-[var(--landing-card-border-on-dark)] flex flex-col justify-end overflow-hidden pointer-events-auto transition-opacity duration-300 cursor-pointer group focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--landing-katalog-text)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--landing-katalog-bg)]',
            activeIndex === idx
              ? 'ring-1 ring-white/40 shadow-2xl'
              : 'shadow-lg',
          ]"
          :data-index="idx"
          @dragstart.prevent
          @click="onCardClick($event, cat)"
        >
          <!-- Full-bleed Category Image -->
          <img
            v-if="cat.cover_image"
            :src="cat.cover_image"
            alt=""
            draggable="false"
            loading="eager"
            decoding="async"
            class="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105 motion-reduce:transform-none pointer-events-none select-none"
          />
          <div
            v-else
            class="absolute inset-0 bg-[var(--landing-katalog-bg)] text-[var(--landing-katalog-text-muted)] flex items-center justify-center pointer-events-none"
          >
            <span v-html="cat.icon_svg" class="w-12 h-12"></span>
          </div>

          <!-- High-contrast Bottom Scrim -->
          <div
            aria-hidden="true"
            class="pointer-events-none absolute inset-x-0 bottom-0 h-[58%]"
            style="background: var(--landing-card-scrim)"
          ></div>

          <!-- Card Title Overlay -->
          <div class="relative z-10 px-4 pb-4 pt-10 sm:px-5 sm:pb-5 text-left">
            <h3
              class="font-semibold text-[var(--landing-katalog-text)] text-sm sm:text-base leading-snug line-clamp-2 drop-shadow-[0_1px_2px_rgba(6,31,51,0.65)]"
            >
              {{ cat.title }}
            </h3>
          </div>
        </a>
      </div>
    </div>
  </div>
</template>

<style scoped>
.c3d-card {
  backface-visibility: hidden;
  -webkit-backface-visibility: hidden;
  will-change: transform, opacity;
}
</style>
