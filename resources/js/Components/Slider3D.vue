<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, computed } from "vue";
import { router } from "@inertiajs/vue3";

export interface CategoryItem {
  id: number;
  slug: string;
  order_label: string;
  short_title: string;
  title: string;
  subtitle: string | null;
  description: string | null;
  theme: string;
  cover_image: string | null;
  icon_svg: string | null;
  sub_types_summary: string[] | null;
  order_num: number;
  products?: any[];
}

const props = defineProps<{
  categories: CategoryItem[];
}>();

const wrapperRef = ref<HTMLElement | null>(null);
const stageRef = ref<HTMLElement | null>(null);
const trackRef = ref<HTMLElement | null>(null);
const activeIndex = ref(0);

const N = computed(() => props.categories.length);
const angleStep = computed(() => 360 / (N.value || 16));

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
  const count = Math.max(6, N.value || 16);
  return Math.round((cardW + gap) / (2 * Math.tan(Math.PI / count)));
}

function normalizeAngle(a: number): number {
  let val = a % 360;
  if (val < 0) val += 360;
  return val;
}

function renderCylinder(force = false) {
  if (!trackRef.value) return;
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
    const cardAngle = i * step;
    const rawTheta = (cardAngle + currentAngle) % 360;
    const theta = ((rawTheta + 540) % 360) - 180;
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

  const norm = normalizeAngle(-currentAngle);
  const rawIdx = Math.round(norm / step) % N.value;
  activeIndex.value = (rawIdx + N.value) % N.value;
}

function animate(now = performance.now()) {
  const dt = lastAnimTime ? Math.min(0.05, Math.max(0, (now - lastAnimTime) / 1000)) : 0.016;
  lastAnimTime = now;

  if (isDragging) {
    currentAngle += velocity;
    velocity *= 0.88;
    targetAngle = currentAngle;
  } else if (isStepping) {
    const diff = targetAngle - currentAngle;
    if (Math.abs(diff) > 0.02) {
      currentAngle += diff * 0.14;
    } else {
      currentAngle = targetAngle;
      isStepping = false;
    }
  } else if (Math.abs(velocity) > 0.01) {
    currentAngle += velocity;
    velocity *= 0.92;
    targetAngle = currentAngle;
  } else {
    velocity = 0;
    if (!isHovered && !isFocused && !prefersReduced) {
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
  currentAngle += deltaX * factor * 1.15;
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

function onStageKeyDown(e: KeyboardEvent) {
  if (e.key === "ArrowLeft") {
    e.preventDefault();
    velocity = 0;
    isStepping = true;
    targetAngle += angleStep.value;
  } else if (e.key === "ArrowRight") {
    e.preventDefault();
    velocity = 0;
    isStepping = true;
    targetAngle -= angleStep.value;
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

function footerCountText(cat: CategoryItem): string {
  const productCount = cat.products?.length ?? 0;
  if (productCount > 0) {
    return `${productCount} Produk Terdaftar`;
  }
  const subCount = cat.sub_types_summary?.length ?? 0;
  return `${subCount} Jenis Spesifikasi`;
}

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
    <!-- Single-camera 3D Concave Cylindrical Gallery Stage -->
    <div
      ref="stageRef"
      class="c3d-stage relative mx-auto h-[350px] sm:h-[440px] md:h-[520px] lg:h-[570px] w-full flex items-center justify-center pointer-events-none"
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
            'c3d-card absolute w-[236px] sm:w-[264px] md:w-[280px] lg:w-[296px] h-[365px] sm:h-[395px] md:h-[410px] lg:h-[420px] rounded-2xl bg-white border border-slate-200 flex flex-col overflow-hidden pointer-events-auto transition-opacity duration-300 cursor-pointer group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#3f52d6]',
            activeIndex === idx
              ? 'ring-1 ring-[#3f52d6]/30 shadow-lg'
              : 'shadow-md',
          ]"
          :data-index="idx"
          @dragstart.prevent
          @click="onCardClick($event, cat)"
        >
          <!-- Card Header & Badge -->
          <div
            class="p-4 pb-2 flex items-center justify-between border-b border-slate-100/80 bg-slate-50/60"
          >
            <span
              class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-blue-50 text-blue-700 font-mono font-bold text-xs"
            >
              {{ cat.order_label }}
            </span>
            <span
              class="text-[11px] font-semibold text-slate-500 uppercase tracking-wider"
            >
              LKPP INAPROC
            </span>
          </div>

          <!-- Card Image & Icon -->
          <div
            class="relative flex-1 bg-gradient-to-b from-slate-50 to-white flex items-center justify-center p-4 overflow-hidden"
          >
            <img
              v-if="cat.cover_image"
              :src="cat.cover_image"
              :alt="cat.short_title"
              draggable="false"
              class="max-h-36 sm:max-h-44 w-auto object-contain transition-transform duration-300 group-hover:scale-105 pointer-events-none select-none"
            />
            <div
              v-else
              class="w-16 h-16 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center pointer-events-none"
            >
              <span v-html="cat.icon_svg" class="w-8 h-8"></span>
            </div>
          </div>

          <!-- Card Body Details -->
          <div
            class="p-4 pt-2 bg-white flex flex-col justify-between border-t border-slate-100"
          >
            <div>
              <div
                class="text-[11px] font-bold text-blue-600 uppercase tracking-wider"
              >
                {{ cat.short_title }}
              </div>
              <h3
                class="font-bold text-slate-900 text-sm leading-snug line-clamp-1 mt-0.5 group-hover:text-blue-600 transition-colors"
              >
                {{ cat.title }}
              </h3>
              <p class="text-xs text-slate-500 line-clamp-2 mt-1">
                {{ cat.subtitle || cat.description }}
              </p>
            </div>

            <!-- Tags / Product summary -->
            <div
              class="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between"
            >
              <div class="text-[11px] text-slate-500 font-medium">
                {{ footerCountText(cat) }}
              </div>
              <span
                class="text-xs font-bold text-blue-600 flex items-center gap-1 group-hover:translate-x-1 transition-transform"
              >
                Lihat Produk &rarr;
              </span>
            </div>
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
