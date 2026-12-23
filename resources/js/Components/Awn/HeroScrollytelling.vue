<script lang="ts">
// Persists across Inertia SPA navigations; resets on full page load / browser refresh.
let hasPlayedHeroIntro = false;
</script>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue';
import { makeSequence, type Sequence } from '@/lib/sequence';
import { AWN_LOGO_IMAGE, PROJECTS } from './data';

const props = defineProps<{
  reducedMotion: boolean;
}>();

const emit = defineEmits<{
  (e: 'navigate', target: string): void;
  (e: 'openRfq'): void;
  (e: 'settled', nextScrollY: number): void;
}>();

const FRAME_COUNT = 192;
const STAGE_A_END = 0.78;
const STAGE_B_END = 0.94;
const POSTER_DESKTOP = '/films/hero-seq/f_001.webp?r=veo24';
const POSTER_MOBILE = '/films/hero-seq/768/f_001.webp?r=veo24';
const SRC_ASPECT = 16 / 9;

interface ScreenKey {
  f: number;
  ty: number;
  by: number;
  tlx: number;
  blx: number;
  trx: number;
  brx: number;
  nlx: number;
  nrx: number;
  nby: number;
}

// Measured normalized trapezoid + webcam notch coordinates of the inner laptop screen (0-based frame indices 54..191)
const SCREEN_KEYS: ScreenKey[] = [
  { f: 54, ty: 0.5, by: 0.506, tlx: 0.318, blx: 0.335, trx: 0.682, brx: 0.665, nlx: 0.4734, nrx: 0.525, nby: 0.502 },
  { f: 56, ty: 0.4722, by: 0.5111, tlx: 0.3158, blx: 0.3349, trx: 0.6836, brx: 0.6651, nlx: 0.4734, nrx: 0.5234, nby: 0.475 },
  { f: 58, ty: 0.45, by: 0.5139, tlx: 0.3123, blx: 0.3369, trx: 0.6866, brx: 0.6645, nlx: 0.4734, nrx: 0.525, nby: 0.4556 },
  { f: 60, ty: 0.4306, by: 0.5139, tlx: 0.311, blx: 0.3359, trx: 0.6876, brx: 0.6651, nlx: 0.475, nrx: 0.525, nby: 0.4361 },
  { f: 62, ty: 0.4083, by: 0.5139, tlx: 0.3107, blx: 0.3343, trx: 0.6885, brx: 0.6663, nlx: 0.475, nrx: 0.525, nby: 0.4139 },
  { f: 64, ty: 0.3861, by: 0.5167, tlx: 0.31, blx: 0.3336, trx: 0.689, brx: 0.6669, nlx: 0.475, nrx: 0.525, nby: 0.3917 },
  { f: 66, ty: 0.3611, by: 0.5167, tlx: 0.3089, blx: 0.3324, trx: 0.6901, brx: 0.6681, nlx: 0.475, nrx: 0.525, nby: 0.3694 },
  { f: 68, ty: 0.3389, by: 0.5167, tlx: 0.3088, blx: 0.332, trx: 0.69, brx: 0.6684, nlx: 0.4734, nrx: 0.525, nby: 0.3472 },
  { f: 70, ty: 0.3167, by: 0.5167, tlx: 0.3085, blx: 0.3309, trx: 0.6906, brx: 0.6695, nlx: 0.4734, nrx: 0.525, nby: 0.3278 },
  { f: 72, ty: 0.2944, by: 0.5167, tlx: 0.3081, blx: 0.3294, trx: 0.6908, brx: 0.6708, nlx: 0.475, nrx: 0.525, nby: 0.3028 },
  { f: 74, ty: 0.2722, by: 0.5194, tlx: 0.3078, blx: 0.3284, trx: 0.6912, brx: 0.6717, nlx: 0.4734, nrx: 0.525, nby: 0.2833 },
  { f: 76, ty: 0.2528, by: 0.5194, tlx: 0.3075, blx: 0.327, trx: 0.6912, brx: 0.673, nlx: 0.4734, nrx: 0.525, nby: 0.2639 },
  { f: 78, ty: 0.2333, by: 0.5222, tlx: 0.3073, blx: 0.326, trx: 0.6915, brx: 0.6739, nlx: 0.4734, nrx: 0.525, nby: 0.2472 },
  { f: 80, ty: 0.2167, by: 0.525, tlx: 0.3074, blx: 0.3248, trx: 0.6914, brx: 0.6752, nlx: 0.4734, nrx: 0.525, nby: 0.2306 },
  { f: 82, ty: 0.2028, by: 0.525, tlx: 0.3076, blx: 0.3233, trx: 0.6914, brx: 0.6764, nlx: 0.4734, nrx: 0.525, nby: 0.2167 },
  { f: 84, ty: 0.1917, by: 0.5278, tlx: 0.3079, blx: 0.322, trx: 0.6913, brx: 0.6775, nlx: 0.4734, nrx: 0.525, nby: 0.2056 },
  { f: 88, ty: 0.1694, by: 0.5333, tlx: 0.3078, blx: 0.3195, trx: 0.6913, brx: 0.68, nlx: 0.4734, nrx: 0.525, nby: 0.1861 },
  { f: 92, ty: 0.1583, by: 0.5389, tlx: 0.3075, blx: 0.3172, trx: 0.6911, brx: 0.6827, nlx: 0.4734, nrx: 0.525, nby: 0.175 },
  { f: 96, ty: 0.15, by: 0.5444, tlx: 0.3074, blx: 0.314, trx: 0.692, brx: 0.6852, nlx: 0.4734, nrx: 0.525, nby: 0.1667 },
  { f: 100, ty: 0.1472, by: 0.5528, tlx: 0.3066, blx: 0.3111, trx: 0.6929, brx: 0.6879, nlx: 0.4734, nrx: 0.525, nby: 0.1639 },
  { f: 104, ty: 0.15, by: 0.5611, tlx: 0.3052, blx: 0.3083, trx: 0.6939, brx: 0.6913, nlx: 0.4734, nrx: 0.525, nby: 0.1667 },
  { f: 108, ty: 0.1528, by: 0.5694, tlx: 0.3047, blx: 0.3047, trx: 0.6953, brx: 0.6953, nlx: 0.4734, nrx: 0.525, nby: 0.1694 },
  { f: 112, ty: 0.1556, by: 0.5806, tlx: 0.3025, blx: 0.2999, trx: 0.6984, brx: 0.6984, nlx: 0.4734, nrx: 0.5266, nby: 0.1722 },
  { f: 116, ty: 0.1556, by: 0.5889, tlx: 0.2969, blx: 0.2969, trx: 0.7005, brx: 0.7037, nlx: 0.4734, nrx: 0.5266, nby: 0.1722 },
  { f: 120, ty: 0.1556, by: 0.6, tlx: 0.2922, blx: 0.2922, trx: 0.7056, brx: 0.7072, nlx: 0.4719, nrx: 0.5266, nby: 0.1722 },
  { f: 124, ty: 0.1556, by: 0.6083, tlx: 0.2875, blx: 0.2875, trx: 0.7099, brx: 0.7129, nlx: 0.4719, nrx: 0.5281, nby: 0.1722 },
  { f: 128, ty: 0.1556, by: 0.6222, tlx: 0.2828, blx: 0.2828, trx: 0.7172, brx: 0.7172, nlx: 0.4719, nrx: 0.5281, nby: 0.1722 },
  { f: 132, ty: 0.1556, by: 0.6333, tlx: 0.2766, blx: 0.2766, trx: 0.7215, brx: 0.7244, nlx: 0.4703, nrx: 0.5297, nby: 0.1722 },
  { f: 136, ty: 0.1528, by: 0.6472, tlx: 0.2703, blx: 0.2703, trx: 0.7297, brx: 0.7297, nlx: 0.4688, nrx: 0.5312, nby: 0.1722 },
  { f: 140, ty: 0.1528, by: 0.6611, tlx: 0.2625, blx: 0.2625, trx: 0.7358, brx: 0.7384, nlx: 0.4688, nrx: 0.5312, nby: 0.1722 },
  { f: 144, ty: 0.15, by: 0.6778, tlx: 0.2557, blx: 0.2529, trx: 0.7453, brx: 0.7453, nlx: 0.4672, nrx: 0.5328, nby: 0.1694 },
  { f: 148, ty: 0.1472, by: 0.6972, tlx: 0.2463, blx: 0.2428, trx: 0.7544, brx: 0.7552, nlx: 0.4656, nrx: 0.5344, nby: 0.1667 },
  { f: 152, ty: 0.1417, by: 0.7167, tlx: 0.2349, blx: 0.2336, trx: 0.7656, brx: 0.7656, nlx: 0.4641, nrx: 0.5359, nby: 0.1639 },
  { f: 156, ty: 0.1389, by: 0.7389, tlx: 0.224, blx: 0.2209, trx: 0.7758, brx: 0.7779, nlx: 0.4625, nrx: 0.5359, nby: 0.1611 },
  { f: 160, ty: 0.1333, by: 0.7611, tlx: 0.2115, blx: 0.2083, trx: 0.7884, brx: 0.7902, nlx: 0.4609, nrx: 0.5391, nby: 0.1583 },
  { f: 164, ty: 0.125, by: 0.7833, tlx: 0.1969, blx: 0.1969, trx: 0.8006, brx: 0.8041, nlx: 0.4594, nrx: 0.5406, nby: 0.1528 },
  { f: 168, ty: 0.1194, by: 0.8083, tlx: 0.1838, blx: 0.1823, trx: 0.8148, brx: 0.817, nlx: 0.4578, nrx: 0.5422, nby: 0.1444 },
  { f: 172, ty: 0.1111, by: 0.8306, tlx: 0.1701, blx: 0.168, trx: 0.829, brx: 0.8308, nlx: 0.4547, nrx: 0.5437, nby: 0.1389 },
  { f: 176, ty: 0.1028, by: 0.8528, tlx: 0.1559, blx: 0.1538, trx: 0.843, brx: 0.8451, nlx: 0.4531, nrx: 0.5453, nby: 0.1306 },
  { f: 180, ty: 0.0944, by: 0.875, tlx: 0.1423, blx: 0.1397, trx: 0.8562, brx: 0.8587, nlx: 0.4516, nrx: 0.5469, nby: 0.1222 },
  { f: 184, ty: 0.0833, by: 0.8972, tlx: 0.129, blx: 0.1256, trx: 0.8692, brx: 0.8727, nlx: 0.45, nrx: 0.55, nby: 0.1139 },
  { f: 188, ty: 0.0722, by: 0.9167, tlx: 0.1161, blx: 0.1122, trx: 0.8822, brx: 0.8854, nlx: 0.4484, nrx: 0.5516, nby: 0.1056 },
  { f: 191, ty: 0.0667, by: 0.9306, tlx: 0.1076, blx: 0.1026, trx: 0.8912, brx: 0.8947, nlx: 0.4469, nrx: 0.5516, nby: 0.1 },
];

const heroEl = ref<HTMLElement | null>(null);
const heroCv = ref<HTMLCanvasElement | null>(null);
const cellsCv = ref<HTMLCanvasElement | null>(null);
const portalEl = ref<HTMLElement | null>(null);
const screenStageEl = ref<HTMLElement | null>(null);
const sheenEl = ref<HTMLElement | null>(null);

const introDone = ref(hasPlayedHeroIntro);
const isSettled = ref(hasPlayedHeroIntro);
const cellsHidden = ref(hasPlayedHeroIntro);

const copyALines = ['Dari spesifikasi', 'ke sistem siap pakai —'];

interface SplitChar {
  char: string;
  delay: number;
}

interface SplitWord {
  chars: SplitChar[];
}

function splitLine(text: string, lineIndex: number): SplitWord[] {
  let idx = 0;
  return text.split(' ').map((word) => {
    const chars = Array.from(word).map((char) => {
      const delay = lineIndex * 90 + idx * 24;
      idx += 1;
      return { char, delay };
    });
    return { chars };
  });
}

const copyAWords = computed(() => copyALines.map((line, li) => splitLine(line, li)));

let vw = 1440;
let vh = 900;
let dpr = 1;
let isMobile = false;

let heroCtx: CanvasRenderingContext2D | null = null;
let cellsCtx: CanvasRenderingContext2D | null = null;
let seq: Sequence | null = null;

let pShow = 0;
let lastDrawnKey = '';
let lastTargetIndex = 0;
let lastDrawnIndex = 0;
let lastFrameTime = 0;

let revealStartTime = 0;
let revealActive = false;
let revealTotalDur = 0;
let timers: number[] = [];
let settleTimer: number | null = null;

function clamp(v: number, min = 0, max = 1): number {
  return Math.max(min, Math.min(max, v));
}

function mapRange(v: number, inMin: number, inMax: number, outMin: number, outMax: number): number {
  if (inMax === inMin) return outMax;
  const t = clamp((v - inMin) / (inMax - inMin));
  return outMin + t * (outMax - outMin);
}

function smoothstep(t: number): number {
  const c = clamp(t);
  return c * c * (3 - 2 * c);
}

function getSourceSize(src: CanvasImageSource): { w: number; h: number } {
  if (src instanceof HTMLImageElement) {
    return { w: src.naturalWidth, h: src.naturalHeight };
  }
  if ('width' in src && 'height' in src) {
    return { w: Number(src.width) || 0, h: Number(src.height) || 0 };
  }
  return { w: 0, h: 0 };
}

function sampleScreenQuad(frameIndex0: number): ScreenKey {
  const pad = 0.0008;
  const first = SCREEN_KEYS[0];
  const last = SCREEN_KEYS[SCREEN_KEYS.length - 1];
  let q = last;

  if (frameIndex0 <= first.f) {
    q = first;
  } else if (frameIndex0 < last.f) {
    for (let i = 0; i < SCREEN_KEYS.length - 1; i++) {
      const a = SCREEN_KEYS[i];
      const b = SCREEN_KEYS[i + 1];
      if (frameIndex0 >= a.f && frameIndex0 <= b.f) {
        const t = (frameIndex0 - a.f) / (b.f - a.f);
        q = {
          f: frameIndex0,
          ty: a.ty + (b.ty - a.ty) * t,
          by: a.by + (b.by - a.by) * t,
          tlx: a.tlx + (b.tlx - a.tlx) * t,
          blx: a.blx + (b.blx - a.blx) * t,
          trx: a.trx + (b.trx - a.trx) * t,
          brx: a.brx + (b.brx - a.brx) * t,
          nlx: a.nlx + (b.nlx - a.nlx) * t,
          nrx: a.nrx + (b.nrx - a.nrx) * t,
          nby: a.nby + (b.nby - a.nby) * t,
        };
        break;
      }
    }
  }

  return {
    f: frameIndex0,
    ty: q.ty - pad,
    by: q.by + pad,
    tlx: q.tlx - pad,
    blx: q.blx - pad,
    trx: q.trx + pad,
    brx: q.brx + pad,
    nlx: q.nlx + pad,
    nrx: q.nrx - pad,
    nby: q.nby - pad,
  };
}

function getFrameFloat(progress: number): number {
  return clamp(progress / STAGE_A_END) * (FRAME_COUNT - 1);
}

function computeCoverMetrics(cwCss: number, chCss: number) {
  let dw: number;
  let dh: number;
  if (cwCss / Math.max(1, chCss) > SRC_ASPECT) {
    dw = cwCss;
    dh = cwCss / SRC_ASPECT;
  } else {
    dh = chCss;
    dw = chCss * SRC_ASPECT;
  }
  return {
    dx: (cwCss - dw) * 0.5,
    dy: (chCss - dh) * 0.5,
    dw,
    dh,
  };
}

function computeStageBMetrics(progress: number, cwCss: number, chCss: number, frameFloat: number) {
  const { dx, dy, dw, dh } = computeCoverMetrics(cwCss, chCss);
  const quad = sampleScreenQuad(frameFloat);
  const tlx0 = dx + quad.tlx * dw;
  const blx0 = dx + quad.blx * dw;
  const trx0 = dx + quad.trx * dw;
  const brx0 = dx + quad.brx * dw;
  const ty0 = dy + quad.ty * dh;
  const by0 = dy + quad.by * dh;
  const nlx0 = dx + quad.nlx * dw;
  const nrx0 = dx + quad.nrx * dw;
  const nby0 = dy + quad.nby * dh;

  const minX0 = Math.min(tlx0, blx0);
  const maxX0 = Math.max(trx0, brx0);
  const cx = (minX0 + maxX0) * 0.5;
  const cy = (ty0 + by0) * 0.5;

  const z = smoothstep(clamp((progress - STAGE_A_END) / (STAGE_B_END - STAGE_A_END)));
  if (z <= 0.0005) {
    return {
      z: 0,
      zoom: 1,
      cx: cwCss * 0.5,
      cy: chCss * 0.5,
      tlx: tlx0,
      blx: blx0,
      trx: trx0,
      brx: brx0,
      ty: ty0,
      by: by0,
      nlx: nlx0,
      nrx: nrx0,
      nby: nby0,
    };
  }

  const endZoom =
    Math.max(
      1,
      cx > minX0 ? cx / (cx - minX0) : 1,
      maxX0 > cx ? (cwCss - cx) / (maxX0 - cx) : 1,
      cy > ty0 ? cy / (cy - ty0) : 1,
      by0 > cy ? (chCss - cy) / (by0 - cy) : 1,
      cy > nby0 ? cy / (cy - nby0) : 1,
    ) * 1.04;
  const zoom = 1 + (endZoom - 1) * z;

  const zx = (v: number) => cx + (v - cx) * zoom;
  const zy = (v: number) => cy + (v - cy) * zoom;

  return {
    z,
    zoom,
    cx,
    cy,
    tlx: zx(tlx0),
    blx: zx(blx0),
    trx: zx(trx0),
    brx: zx(brx0),
    ty: zy(ty0),
    by: zy(by0),
    nlx: zx(nlx0),
    nrx: zx(nrx0),
    nby: zy(nby0),
  };
}

const copyAStyle = ref<{ opacity: string; filter: string }>({ opacity: '1', filter: 'blur(0px)' });
const scrimDarkOpacity = ref(1);

function applySettledDom() {
  const portal = portalEl.value;
  const stage = screenStageEl.value;
  const sheen = sheenEl.value;

  if (portal) {
    portal.style.opacity = '1';
    portal.style.filter = '';
    portal.style.clipPath = 'none';
    portal.classList.add('is-interactive');
  }
  if (stage) {
    stage.style.transform = 'translate3d(0px, 0px, 0) scale(1)';
  }
  if (sheen) {
    sheen.style.opacity = '0';
  }
  copyAStyle.value = { opacity: '0', filter: 'none' };
  scrimDarkOpacity.value = 0;
}

function completeHeroIntro(preserveViewport = true) {
  if (isSettled.value) return;

  if (settleTimer !== null) {
    window.clearTimeout(settleTimer);
    settleTimer = null;
  }
  timers.forEach((id) => window.clearTimeout(id));
  timers = [];
  revealActive = false;

  hasPlayedHeroIntro = true;
  isSettled.value = true;
  introDone.value = true;
  cellsHidden.value = true;

  seq?.dispose();
  seq = null;

  const el = heroEl.value;
  const anchor = (el?.nextElementSibling as HTMLElement | null) ?? null;

  if (preserveViewport && el && anchor) {
    const topBefore = anchor.getBoundingClientRect().top;
    el.classList.add('is-settled');
    applySettledDom();
    const topAfter = anchor.getBoundingClientRect().top;
    const delta = topAfter - topBefore;
    const nextY = Math.abs(delta) > 0.5 ? Math.max(0, window.scrollY + delta) : window.scrollY;
    if (Math.abs(delta) > 0.5) {
      window.scrollTo({ top: nextY, behavior: 'instant' as ScrollBehavior });
    }
    emit('settled', nextY);
    return;
  }

  el?.classList.add('is-settled');
  applySettledDom();
  emit('settled', window.scrollY);
}

function resize() {
  vw = window.innerWidth;
  vh = window.innerHeight;
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  isMobile = vw <= 820 || vh > vw;

  if (isSettled.value) {
    applySettledDom();
    return;
  }

  if (heroCv.value) {
    heroCv.value.width = Math.round(vw * dpr);
    heroCv.value.height = Math.round(vh * dpr);
    heroCtx = heroCv.value.getContext('2d');
    if (heroCtx) {
      heroCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
  }

  if (cellsCv.value && !cellsHidden.value) {
    cellsCv.value.width = Math.round(vw * dpr);
    cellsCv.value.height = Math.round(vh * dpr);
    cellsCtx = cellsCv.value.getContext('2d');
    if (cellsCtx) {
      cellsCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
  }

  lastDrawnKey = '';
  drawLaptopFrame(pShow, true);
  updateLaptopPortal(pShow);
}

function drawLaptopFrame(p: number, force = false) {
  const ctx = heroCtx;
  if (!ctx || !seq) return;

  const frameFloat = getFrameFloat(p);
  const targetIndex =
    p > STAGE_A_END
      ? FRAME_COUNT - 1
      : Math.min(FRAME_COUNT - 1, Math.max(0, Math.round(frameFloat)));
  lastTargetIndex = targetIndex;

  seq.setWant(targetIndex);
  seq.update(p);

  const entry =
    p > STAGE_A_END
      ? seq.getFrame(FRAME_COUNT - 1) ?? seq.nearest(FRAME_COUNT - 1)
      : seq.nearest(targetIndex);
  if (!entry) return;

  lastDrawnIndex = entry.index;
  const stageB = computeStageBMetrics(p, vw, vh, frameFloat);
  const key = `${entry.index}|${stageB.zoom.toFixed(4)}|${vw}x${vh}`;
  if (!force && key === lastDrawnKey) return;
  lastDrawnKey = key;

  const { w: iw, h: ih } = getSourceSize(entry.src);
  if (!iw || !ih) return;

  const baseScale = Math.max(vw / iw, vh / ih);
  const dw0 = iw * baseScale;
  const dh0 = ih * baseScale;
  const dx0 = (vw - dw0) * 0.5;
  const dy0 = (vh - dh0) * 0.5;

  const dx = stageB.cx + (dx0 - stageB.cx) * stageB.zoom;
  const dy = stageB.cy + (dy0 - stageB.cy) * stageB.zoom;
  const dw = dw0 * stageB.zoom;
  const dh = dh0 * stageB.zoom;

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(entry.src, dx, dy, dw, dh);
}

function updateLaptopPortal(progress: number) {
  const portal = portalEl.value;
  const stage = screenStageEl.value;
  const sheen = sheenEl.value;
  if (!portal) return;

  if (props.reducedMotion) {
    const showFull = progress >= 0.65;
    portal.style.opacity = showFull ? '1' : '0';
    portal.style.filter = '';
    portal.style.clipPath = showFull ? 'none' : 'polygon(50% 50%, 50% 50%, 50% 50%)';
    portal.classList.toggle('is-interactive', showFull);
    if (stage) {
      stage.style.transform = 'translate3d(0px, 0px, 0) scale(1, 1)';
    }
    if (sheen) {
      sheen.style.opacity = '0';
    }
    return;
  }

  const frameFloat = getFrameFloat(progress);
  if (frameFloat < 55 && lastDrawnIndex < 55) {
    portal.style.opacity = '0';
    portal.style.filter = '';
    portal.style.clipPath = 'polygon(50% 50%, 50% 50%, 50% 50%)';
    portal.classList.remove('is-interactive');
    return;
  }

  const visualFrame =
    progress <= STAGE_A_END && lastDrawnIndex >= 55 ? lastDrawnIndex : frameFloat;
  const { z, tlx, blx, trx, brx, ty, by, nlx, nrx, nby } = computeStageBMetrics(
    progress,
    vw,
    vh,
    visualFrame,
  );

  const fadeFrame = Math.max(frameFloat, lastDrawnIndex >= 55 ? lastDrawnIndex : 0);
  const fadeT = smoothstep(clamp((fadeFrame - 55) / (58 - 55)));

  const coversViewport =
    tlx <= -0.5 &&
    blx <= -0.5 &&
    trx >= vw + 0.5 &&
    brx >= vw + 0.5 &&
    ty <= -0.5 &&
    by >= vh + 0.5 &&
    nby <= 0.1;

  if (coversViewport) {
    portal.style.clipPath = 'none';
  } else {
    const rn = Math.min(3.5, Math.max(0, (nby - ty) * 0.25));
    const f = (n: number) => `${n.toFixed(1)}px`;
    portal.style.clipPath = `polygon(${f(tlx)} ${f(ty)}, ${f(nlx)} ${f(ty)}, ${f(nlx)} ${f(nby - rn)}, ${f(nlx + rn)} ${f(nby)}, ${f(nrx - rn)} ${f(nby)}, ${f(nrx)} ${f(nby - rn)}, ${f(nrx)} ${f(ty)}, ${f(trx)} ${f(ty)}, ${f(brx)} ${f(by)}, ${f(blx)} ${f(by)})`;
  }

  const lidBright = mapRange(visualFrame, 55, 82, 0.62, 1);
  portal.style.filter = lidBright < 0.995 ? `brightness(${lidBright.toFixed(3)})` : '';
  portal.style.opacity = fadeT.toFixed(4);
  portal.classList.toggle('is-interactive', z >= 0.85);

  if (sheen) {
    sheen.style.opacity = Math.max(0, 1 - z / 0.85).toFixed(4);
  }

  if (stage) {
    const visL = Math.max(0, Math.max(tlx, blx));
    const visR = Math.min(vw, Math.min(trx, brx));
    const visT = Math.max(0, ty);
    const visB = Math.min(vh, by);
    const visW = Math.max(1, visR - visL);
    const visH = Math.max(1, visB - visT);

    const visCx = (visL + visR) * 0.5;
    const visCy = (visT + visB) * 0.5;
    const s = Math.min(1, visW / Math.max(1, vw), visH / Math.max(1, vh));

    const tx = visCx - vw * 0.5;
    const tyPos = visCy - vh * 0.5;
    stage.style.transform = `translate3d(${tx.toFixed(2)}px, ${tyPos.toFixed(2)}px, 0) scale(${s.toFixed(4)})`;
  }
}

function drawCellsReveal(now: number) {
  if (!revealActive || !cellsCtx || cellsHidden.value) return;

  const cols = isMobile ? 5 : 10;
  const colDur = 280;
  const stagger = isMobile ? 90 : 52;
  const elapsed = now - revealStartTime;
  const colW = vw / cols;

  cellsCtx.clearRect(0, 0, vw, vh);
  cellsCtx.fillStyle = '#0B1220';

  for (let i = 0; i < cols; i++) {
    const t = clamp((elapsed - i * stagger) / colDur);
    const eased = 0.5 - 0.5 * Math.cos(Math.PI * t);
    const y = eased * vh;
    const h = vh - y;
    if (h > 0.5) {
      cellsCtx.fillRect(Math.floor(i * colW), y, Math.ceil(colW) + 1, h);
    }
  }

  if (elapsed >= revealTotalDur + 40) {
    revealActive = false;
  }
}

function updateCopyState(p: number) {
  // Copy A fades gently as laptop starts opening so the screen portal takes center stage
  const aOut = smoothstep(clamp((p - 0.18) / (0.34 - 0.18)));
  const a = 1 - aOut;
  copyAStyle.value = {
    opacity: a.toFixed(3),
    filter: a >= 0.995 ? 'none' : `blur(${((1 - a) * 6).toFixed(2)}px)`,
  };

  scrimDarkOpacity.value = 1 - smoothstep(clamp((p - 0.18) / (0.36 - 0.18)));
}

function tick(now: number) {
  if (isSettled.value) return;

  if (revealActive) {
    drawCellsReveal(now);
  }

  const el = heroEl.value;
  if (!el) return;

  const rect = el.getBoundingClientRect();
  const scrollable = Math.max(1, rect.height - vh);
  const heroP = clamp(-rect.top / scrollable);

  const dt = lastFrameTime ? clamp((now - lastFrameTime) / 1000, 0.001, 0.05) : 0.016;
  lastFrameTime = now;

  // Lock permanently once user has scrolled past the bottom of #hero
  if (rect.bottom <= vh + 2) {
    pShow = 1;
    completeHeroIntro(true);
    return;
  }

  if (rect.top > vh + 50) {
    return;
  }

  if (props.reducedMotion) {
    pShow = heroP;
  } else {
    const factor = 1 - Math.exp(-5.5 * dt);
    const step = clamp((heroP - pShow) * factor, -0.025, 0.025);
    pShow = clamp(pShow + step);
  }

  drawLaptopFrame(pShow);
  updateCopyState(pShow);
  updateLaptopPortal(pShow);

  if (heroP >= 0.995 && pShow >= 0.985) {
    if (settleTimer === null) {
      settleTimer = window.setTimeout(() => {
        settleTimer = null;
        if (!isSettled.value && heroEl.value) {
          const sr = heroEl.value.getBoundingClientRect();
          const curP = clamp(-sr.top / Math.max(1, sr.height - vh));
          if (curP >= 0.985) {
            completeHeroIntro(true);
          }
        }
      }, 120);
    }
  } else if (settleTimer !== null) {
    window.clearTimeout(settleTimer);
    settleTimer = null;
  }
}

onMounted(() => {
  if (hasPlayedHeroIntro) {
    isSettled.value = true;
    introDone.value = true;
    cellsHidden.value = true;
    heroEl.value?.classList.add('is-settled');
    applySettledDom();
    return;
  }

  if (props.reducedMotion) {
    completeHeroIntro(false);
    return;
  }

  seq = makeSequence('/films/hero-seq', FRAME_COUNT, 2, 0, 1, (idx) => {
    if (isSettled.value) return;
    if (Math.abs(idx - lastTargetIndex) <= 3) {
      drawLaptopFrame(pShow, true);
      updateLaptopPortal(pShow);
    }
  });

  resize();
  updateCopyState(0);
  updateLaptopPortal(0);

  const cols = isMobile ? 5 : 10;
  const colDur = 280;
  const stagger = isMobile ? 90 : 52;
  revealTotalDur = (cols - 1) * stagger + colDur;

  if (cellsCtx) {
    cellsCtx.fillStyle = '#0B1220';
    cellsCtx.fillRect(0, 0, vw, vh);
  }

  const tStart = window.setTimeout(() => {
    revealStartTime = performance.now();
    revealActive = true;
  }, 150);

  const tIntro = window.setTimeout(() => {
    introDone.value = true;
  }, Math.max(180, 150 + revealTotalDur - 250));

  const tHide = window.setTimeout(() => {
    revealActive = false;
    cellsHidden.value = true;
  }, 150 + revealTotalDur + 100);

  timers = [tStart, tIntro, tHide];
});

onUnmounted(() => {
  if (settleTimer !== null) {
    window.clearTimeout(settleTimer);
    settleTimer = null;
  }
  timers.forEach((id) => window.clearTimeout(id));
  timers = [];
  seq?.dispose();
  seq = null;
});

function forceSettle() {
  completeHeroIntro(false);
}

defineExpose({ tick, resize, forceSettle });
</script>

<template>
  <section
    id="hero"
    ref="heroEl"
    class="awn-hero"
    :class="{ 'intro-done': introDone, 'is-settled': isSettled }"
  >
    <div class="stick">
      <picture v-if="!isSettled" class="hero-poster" aria-hidden="true">
        <source media="(max-width: 820px)" :srcset="POSTER_MOBILE" />
        <img :src="POSTER_DESKTOP" alt="" class="hero-poster" loading="eager" />
      </picture>
      <canvas v-if="!isSettled" id="heroCv" ref="heroCv" aria-hidden="true"></canvas>

      <div v-if="!isSettled" class="scrimL" :style="{ opacity: scrimDarkOpacity }" aria-hidden="true"></div>
      <div v-if="!isSettled" class="scrim scrim-mob-dark" :style="{ opacity: scrimDarkOpacity }" aria-hidden="true"></div>

      <!-- Copy A (light text on dark opening laptop frame) -->
      <div v-if="!isSettled" class="awn-hero-copy awn-hero-copyA" :style="copyAStyle">
        <p class="awn-hero-lead fadeup">
          Solusi IT, rekayasa sistem, dan pengadaan perangkat keras untuk kebutuhan B2B dan B2G — terstruktur dari Badung, Bali.
        </p>
        <h1 class="awn-hero-h split">
          <span
            v-for="(lineWords, li) in copyAWords"
            :key="'al-' + li"
            :class="li === 0 ? 'l1' : 'l2'"
          >
            <template v-for="(word, wi) in lineWords" :key="'aw-' + li + '-' + wi">
              <span class="awn-hero-word">
                <span
                  v-for="(item, ci) in word.chars"
                  :key="'ac-' + li + '-' + wi + '-' + ci"
                  class="ch"
                  :style="{ transitionDelay: `${item.delay}ms` }"
                >{{ item.char }}</span>
              </span>{{ wi < lineWords.length - 1 ? ' ' : '' }}
            </template>
          </span>
        </h1>
      </div>

      <!-- Tracked Laptop Screen Portal (live AWN editorial UI inside the laptop screen) -->
      <div ref="portalEl" class="awn-laptop-portal">
        <div ref="screenStageEl" class="awn-screen-stage">
          <div class="awn-screen-top">
            <span class="awn-screen-brand">
              <img :src="AWN_LOGO_IMAGE" alt="" class="awn-screen-logo" aria-hidden="true" />
              PT. Agung Wijaya Nitya
            </span>
            <span class="awn-screen-loc">Badung, Bali</span>
          </div>

          <div class="awn-screen-center">
            <p class="awn-hero-lead">
              Terdaftar aktif di INAPROC, PaDi UMKM, dan LPSE dengan ketertiban legalitas, kepatuhan pajak, serta jaminan purnajual.
            </p>
            <p class="awn-hero-h">
              <span class="l1">— pengadaan tertib,</span>
              <span class="l2">
                infrastruktur <span :style="{ color: 'var(--acc-light)' }">terjaga.</span>
              </span>
            </p>
            <div class="awn-hero-actions">
              <button type="button" class="awn-btn-dark" @click="$emit('openRfq')">
                Minta Penawaran
              </button>
              <a
                href="#gallery"
                class="awn-link-grey"
                @click.prevent="$emit('navigate', '#gallery')"
              >
                Lihat Katalog
              </a>
            </div>
          </div>

          <div class="awn-screen-caps">
            <a
              v-for="(proj, idx) in PROJECTS"
              :key="proj.indexLabel"
              href="#gallery"
              class="awn-screen-cap"
              @click.prevent="$emit('navigate', '#gallery')"
            >
              <span class="awn-screen-cap-num">0{{ idx + 1 }}</span>
              <span class="awn-screen-cap-title">{{ proj.categoryValue }}</span>
            </a>
          </div>
        </div>
        <div ref="sheenEl" class="awn-laptop-sheen" aria-hidden="true"></div>
      </div>

      <canvas
        v-show="!cellsHidden"
        id="cells"
        ref="cellsCv"
        aria-hidden="true"
      ></canvas>
    </div>
  </section>
</template>
