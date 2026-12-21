<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { makeSequence } from '@/lib/sequence';
import BidangUtamaGallery from '@/Components/BidangUtamaGallery.vue';

interface PilarItem {
  num: string;
  title: string;
  desc: string;
}

const props = defineProps<{
  siteSettings?: Record<string, string>;
}>();

const DEFAULT_PILAR_ITEMS: PilarItem[] = [
  {
    num: '01 · KOMPUTER & IT',
    title: 'Komputer & Perangkat IT',
    desc: 'Pengadaan komputer desktop institusi, monitor kantor, dan perangkat keras teknologi penunjang kerja.',
  },
  {
    num: '02 · DAYA & SERVER',
    title: 'Daya & Rak Server',
    desc: 'Penyediaan UPS (Uninterruptible Power Supply), server rack, dan infrastruktur fisik ruang server.',
  },
  {
    num: '03 · PERLENGKAPAN',
    title: 'Perlengkapan Institusi',
    desc: 'Peralatan penyimpanan, rak arsip berkas, dan perlengkapan penunjang fasilitas kantor institusi.',
  },
  {
    num: '04 · PEMELIHARAAN',
    title: 'Pemeliharaan Hardware',
    desc: 'Layanan pemeliharaan teknis perangkat keras untuk memastikan keandalan operasional perangkat kerja.',
  },
];

const s = (key: string, fallback: string) => {
  const val = props.siteSettings?.[key];
  return val && val.trim().length > 0 ? val : fallback;
};

const pilarItems = computed<PilarItem[]>(() => {
  const raw = props.siteSettings?.pilar_items;
  if (!raw) return DEFAULT_PILAR_ITEMS;
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
  } catch {
    // Fallback to static copy if JSON malformed
  }
  return DEFAULT_PILAR_ITEMS;
});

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

const trackRef = ref<HTMLElement | null>(null);
const canvasRef = ref<HTMLCanvasElement | null>(null);
const portalRef = ref<HTMLElement | null>(null);
const pilarRef = ref<HTMLElement | null>(null);
const sheenRef = ref<HTMLElement | null>(null);
const contentBlockRef = ref<HTMLElement | null>(null);
const isIntroDone = ref(false);

const FRAME_COUNT = 192;
const STAGE_A_END = 0.78;
const STAGE_B_END = 0.96;
const SRC_ASPECT = 16 / 9;

// Velvety critically-damped analytical spring (omega0 = 11, zeta = 1.05)
const SPRING_DISC = Math.sqrt(1.05 * 1.05 - 1);
const R1 = -11 * (1.05 - SPRING_DISC);
const R2 = -11 * (1.05 + SPRING_DISC);
const R_DIFF = R2 - R1;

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

function getSourceSize(src: CanvasImageSource): { w: number; h: number } {
  if (src instanceof HTMLImageElement) {
    return { w: src.naturalWidth, h: src.naturalHeight };
  }
  if ('width' in src && 'height' in src) {
    return { w: Number(src.width) || 0, h: Number(src.height) || 0 };
  }
  return { w: 0, h: 0 };
}

function mapRange(v: number, inMin: number, inMax: number, outMin: number, outMax: number): number {
  if (inMax === inMin) return outMax;
  const t = Math.min(1, Math.max(0, (v - inMin) / (inMax - inMin)));
  return outMin + t * (outMax - outMin);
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

let cleanupListeners: (() => void) | null = null;

onMounted(() => {
  const trackEl = trackRef.value;
  const canvas = canvasRef.value;
  const portalEl = portalRef.value;
  const pilarEl = pilarRef.value;
  const sheenEl = sheenRef.value;
  const contentBlock = contentBlockRef.value;

  if (!trackEl) return;

  const setTrackVars = (scrimOpacity: number, copyOpacity: number) => {
    trackEl.style.setProperty('--hero-scrim-opacity', scrimOpacity.toFixed(4));
    trackEl.style.setProperty('--hero-copy-opacity', copyOpacity.toFixed(4));
    if (contentBlock) {
      contentBlock.classList.toggle('is-hidden-copy', copyOpacity < 0.05);
    }
  };

  const updateLightProgress = (heroD: number) => {
    const raw = Math.min(1, Math.max(0, (heroD - 0.78) / 0.16));
    const smooth = raw * raw * (3 - 2 * raw);
    document.documentElement.style.setProperty('--light-t', smooth.toFixed(4));
  };

  const updateStaticLightProgress = () => {
    if (!pilarEl) return;
    const pilarTop = pilarEl.getBoundingClientRect().top;
    const raw = Math.min(1, Math.max(0, (180 - pilarTop) / 140));
    const smooth = raw * raw * (3 - 2 * raw);
    document.documentElement.style.setProperty('--light-t', smooth.toFixed(4));
  };

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced || !canvas) {
    isIntroDone.value = true;
    setTrackVars(1, 1);
    updateStaticLightProgress();
    window.addEventListener('scroll', updateStaticLightProgress, { passive: true });
    cleanupListeners = () => {
      window.removeEventListener('scroll', updateStaticLightProgress);
    };
    return;
  }

  const ctx = canvas.getContext('2d', { alpha: false });
  if (!ctx) {
    setTrackVars(1, 1);
    updateStaticLightProgress();
    return;
  }

  let introDone = false;
  let prevScrollY = window.scrollY;
  let settleTimer: number | null = null;

  let targetD = 0;
  let springVal = 0;
  let springVel = 0;
  let rafId: number | null = null;
  let lastNow = performance.now();
  let lastDrawnKey = '';
  let lastTargetIndex = 0;
  let lastDrawnIndex = 0;

  let cachedCw = canvas.clientWidth || window.innerWidth;
  let cachedCh = canvas.clientHeight || window.innerHeight;
  let currentDpr = Math.min(window.devicePixelRatio || 1, 1.5);
  let cachedTrackTop = 0;
  let cachedScrollable = 1;
  let cachedNaturalH = cachedCh;
  let cachedBaseFitScale = 1;
  let cachedContentW = cachedCw * 0.92;

  const seq = makeSequence('/films/hero-seq', FRAME_COUNT, 2, 0, 1, (idx) => {
    if (introDone) return;
    if (Math.abs(idx - lastTargetIndex) <= 3 && rafId === null) {
      drawCanvasFrame(true);
      updateLaptopPortal(springVal);
    }
  });

  const getFrameFloat = (progress: number) =>
    Math.min(1, Math.max(0, progress / STAGE_A_END)) * (FRAME_COUNT - 1);

  const measureLayout = () => {
    if (introDone) return;
    cachedCw = canvas.clientWidth || window.innerWidth;
    cachedCh = canvas.clientHeight || window.innerHeight;
    currentDpr = Math.min(window.devicePixelRatio || 1, 1.5);

    const nextW = Math.max(1, Math.round(cachedCw * currentDpr));
    const nextH = Math.max(1, Math.round(cachedCh * currentDpr));
    if (canvas.width !== nextW || canvas.height !== nextH) {
      canvas.width = nextW;
      canvas.height = nextH;
      lastDrawnKey = '';
    }

    const rect = trackEl.getBoundingClientRect();
    cachedTrackTop = rect.top + window.scrollY;
    cachedScrollable = Math.max(0, trackEl.offsetHeight - window.innerHeight);

    if (pilarEl) {
      cachedNaturalH = Math.max(cachedCh, pilarEl.scrollHeight);
      cachedBaseFitScale = Math.min(1, cachedCh / cachedNaturalH);
      const containerEl = pilarEl.querySelector<HTMLElement>('.gallery-header, .pilar-container');
      cachedContentW = containerEl && containerEl.offsetWidth > 0 ? containerEl.offsetWidth : cachedCw * 0.92;
    } else {
      cachedNaturalH = cachedCh;
      cachedBaseFitScale = 1;
      cachedContentW = cachedCw * 0.92;
    }
  };

  const computeCoverMetrics = (cwCss: number, chCss: number) => {
    let dw: number;
    let dh: number;
    if (cwCss / chCss > SRC_ASPECT) {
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
  };

  const computeStageBZoom = (progress: number, cwCss: number, chCss: number, frameFloat: number) => {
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

    const zRaw = Math.min(1, Math.max(0, (progress - STAGE_A_END) / (STAGE_B_END - STAGE_A_END)));
    const z = zRaw * zRaw * (3 - 2 * zRaw);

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

    const leftRatio = cx > minX0 ? cx / (cx - minX0) : 1;
    const rightRatio = maxX0 > cx ? (cwCss - cx) / (maxX0 - cx) : 1;
    const topRatio = cy > ty0 ? cy / (cy - ty0) : 1;
    const bottomRatio = by0 > cy ? (chCss - cy) / (by0 - cy) : 1;
    const notchRatio = cy > nby0 ? cy / (cy - nby0) : 1;
    const endZoom = Math.max(1, leftRatio, rightRatio, topRatio, bottomRatio, notchRatio) * 1.03;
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
  };

  const drawCoverZoom = (src: CanvasImageSource, zoom: number, cxCss: number, cyCss: number) => {
    const cwPx = canvas.width;
    const chPx = canvas.height;
    const { w: iw, h: ih } = getSourceSize(src);
    if (!cwPx || !chPx || !iw || !ih) return;

    const baseScale = Math.max(cwPx / iw, chPx / ih);
    const dw0 = iw * baseScale;
    const dh0 = ih * baseScale;
    const dx0 = (cwPx - dw0) * 0.5;
    const dy0 = (chPx - dh0) * 0.5;

    const cxPx = cxCss * currentDpr;
    const cyPx = cyCss * currentDpr;
    const dx = cxPx + (dx0 - cxPx) * zoom;
    const dy = cyPx + (dy0 - cyPx) * zoom;
    const dw = dw0 * zoom;
    const dh = dh0 * zoom;

    ctx.globalAlpha = 1;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(src, dx, dy, dw, dh);
  };

  const drawCanvasFrame = (force = false) => {
    if (introDone) return;
    const frameFloat = getFrameFloat(springVal);
    const targetIndex =
      springVal > STAGE_A_END
        ? FRAME_COUNT - 1
        : Math.min(FRAME_COUNT - 1, Math.max(0, Math.round(frameFloat)));

    lastTargetIndex = targetIndex;
    seq.setWant(targetIndex);
    seq.update(0.5);

    const entry =
      springVal > STAGE_A_END
        ? seq.getFrame(FRAME_COUNT - 1) ?? seq.nearest(FRAME_COUNT - 1)
        : seq.nearest(targetIndex);
    if (!entry) return;

    lastDrawnIndex = entry.index;
    const stageB = computeStageBZoom(springVal, cachedCw, cachedCh, frameFloat);
    const key = `${entry.index}|${stageB.zoom.toFixed(4)}|${canvas.width}x${canvas.height}`;
    if (!force && key === lastDrawnKey) return;
    lastDrawnKey = key;

    drawCoverZoom(entry.src, stageB.zoom, stageB.cx, stageB.cy);
  };

  const computeScrollD = (): number => {
    if (cachedScrollable <= 0) return 0;
    return Math.min(1, Math.max(0, (window.scrollY - cachedTrackTop) / cachedScrollable));
  };

  const isPastTrackBottom = (): boolean =>
    cachedScrollable > 0 && window.scrollY > cachedTrackTop + cachedScrollable + 2;

  const updateLaptopPortal = (progress: number) => {
    if (!portalEl || introDone) return;

    const frameFloat = getFrameFloat(progress);
    if (frameFloat < 55 && lastDrawnIndex < 55) {
      portalEl.style.opacity = '0';
      portalEl.style.filter = '';
      portalEl.style.clipPath = 'polygon(50% 50%, 50% 50%, 50% 50%)';
      portalEl.classList.remove('is-interactive');
      return;
    }

    const visualFrame =
      progress <= STAGE_A_END && lastDrawnIndex >= 55 ? lastDrawnIndex : frameFloat;
    const { z, tlx, blx, trx, brx, ty, by, nlx, nrx, nby } = computeStageBZoom(
      progress,
      cachedCw,
      cachedCh,
      visualFrame
    );

    const fadeFrame = Math.max(frameFloat, lastDrawnIndex >= 55 ? lastDrawnIndex : 0);
    const fadeT = mapRange(fadeFrame, 55, 57, 0, 1);
    const portalOpacity = fadeT * fadeT * (3 - 2 * fadeT);

    const coversViewport =
      tlx <= -0.5 &&
      blx <= -0.5 &&
      trx >= cachedCw + 0.5 &&
      brx >= cachedCw + 0.5 &&
      ty <= -0.5 &&
      by >= cachedCh + 0.5 &&
      nby <= 0.1;

    if (coversViewport) {
      portalEl.style.clipPath = 'none';
    } else {
      const rn = Math.min(3.5, Math.max(0, (nby - ty) * 0.25));
      const f = (n: number) => `${n.toFixed(1)}px`;
      portalEl.style.clipPath = `polygon(${f(tlx)} ${f(ty)}, ${f(nlx)} ${f(ty)}, ${f(nlx)} ${f(nby - rn)}, ${f(nlx + rn)} ${f(nby)}, ${f(nrx - rn)} ${f(nby)}, ${f(nrx)} ${f(nby - rn)}, ${f(nrx)} ${f(ty)}, ${f(trx)} ${f(ty)}, ${f(brx)} ${f(by)}, ${f(blx)} ${f(by)})`;
    }

    const lidBright = mapRange(visualFrame, 55, 82, 0.62, 1);
    portalEl.style.filter = lidBright < 0.995 ? `brightness(${lidBright.toFixed(3)})` : '';
    portalEl.style.opacity = portalOpacity.toFixed(4);
    portalEl.classList.toggle('is-interactive', z >= 0.92);

    if (sheenEl) {
      sheenEl.style.opacity = Math.max(0, 1 - z / 0.85).toFixed(4);
    }

    if (pilarEl) {
      const visL = Math.max(0, Math.max(tlx, blx));
      const visR = Math.min(cachedCw, Math.min(trx, brx));
      const visT = Math.max(0, ty);
      const visB = Math.min(cachedCh, by);
      const visW = Math.max(1, visR - visL);
      const visH = Math.max(1, visB - visT);

      const visCx = (visL + visR) * 0.5;
      const visCy = (visT + visB) * 0.5;
      const fitScale =
        cachedBaseFitScale < 1
          ? cachedBaseFitScale + (1 - cachedBaseFitScale) * mapRange(z, 0.85, 1, 0, 1)
          : 1;
      const maxSafeBoost = Math.min(1.12, (cachedCw * 0.88) / Math.max(1, cachedContentW));
      const desktopBoost = cachedCw > 960 ? 1 + (maxSafeBoost - 1) * (1 - z) : 1;

      let sx: number;
      let sy: number;
      if (cachedCw > 960) {
        sx = Math.min(1, (visW / cachedCw) * fitScale * desktopBoost);
        sy = Math.min(sx, (visH / cachedCh) * fitScale);
      } else {
        const mobileSafe = 1 + (Math.min(1, (cachedCw * 0.9) / Math.max(1, cachedContentW)) - 1) * (1 - z);
        const fullH = Math.max(visH, cachedCh * 0.3944);
        sx = Math.min(visW / cachedCw, fullH / cachedCh, 1) * fitScale * mobileSafe;
        sy = Math.min(sx, (visH / cachedCh) * fitScale);
      }

      const tx = visCx - cachedCw * 0.5 * sx;
      const tyPos =
        cachedBaseFitScale < 1 && z > 0.85
          ? (visCy - cachedNaturalH * 0.5 * sy) * (1 - mapRange(z, 0.85, 1, 0, 1))
          : visCy - cachedNaturalH * 0.5 * sy;

      pilarEl.style.transform = `translate3d(${tx.toFixed(2)}px, ${tyPos.toFixed(2)}px, 0) scale(${sx.toFixed(4)}, ${sy.toFixed(4)})`;
    }
  };

  const updateTimelineStyles = (progress: number) => {
    if (introDone) return;
    const copyOpacity = mapRange(progress, 0.06, 0.22, 1, 0);
    const scrimOpacity = mapRange(progress, 0.08, 0.26, 1, 0);
    setTrackVars(scrimOpacity, copyOpacity);
    updateLaptopPortal(progress);
    updateLightProgress(progress);
  };

  const completeIntro = () => {
    if (introDone) return;
    introDone = true;
    isIntroDone.value = true;

    if (settleTimer !== null) {
      window.clearTimeout(settleTimer);
      settleTimer = null;
    }
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    seq.dispose();

    const anchorEl = pilarEl;
    const topBefore = anchorEl ? anchorEl.getBoundingClientRect().top : 0;

    trackEl.classList.add('is-intro-done');
    trackEl.style.setProperty('--hero-scrim-opacity', '1');
    trackEl.style.setProperty('--hero-copy-opacity', '1');
    if (contentBlock) {
      contentBlock.classList.remove('is-hidden-copy');
    }

    if (portalEl) {
      portalEl.classList.remove('is-interactive');
      portalEl.style.clipPath = '';
      portalEl.style.filter = '';
      portalEl.style.opacity = '';
    }

    if (pilarEl) {
      pilarEl.style.transform = '';
    }

    const topAfter = anchorEl ? anchorEl.getBoundingClientRect().top : 0;
    const delta = topAfter - topBefore;
    if (Math.abs(delta) > 0.5) {
      window.scrollBy({ top: delta, behavior: 'instant' as ScrollBehavior });
    }

    prevScrollY = window.scrollY;
    updateStaticLightProgress();
    window.dispatchEvent(new CustomEvent('mercury:intro-done'));
  };

  const scheduleSettleComplete = () => {
    if (introDone) return;
    if (settleTimer !== null) {
      window.clearTimeout(settleTimer);
    }
    settleTimer = window.setTimeout(() => {
      settleTimer = null;
      if (!introDone && computeScrollD() >= 0.995 && springVal >= 0.985) {
        completeIntro();
      }
    }, 100);
  };

  const stepSpring = (now: number) => {
    rafId = null;
    if (introDone) return;

    const dt = Math.min(Math.max((now - lastNow) / 1000, 0.001), 0.05);
    lastNow = now;

    targetD = computeScrollD();
    if (isPastTrackBottom()) {
      springVal = 1;
      springVel = 0;
      completeIntro();
      return;
    }

    const x0 = springVal - targetD;
    const v0 = springVel;
    const c1 = (R2 * x0 - v0) / R_DIFF;
    const c2 = (v0 - R1 * x0) / R_DIFF;
    const e1 = Math.exp(R1 * dt);
    const e2 = Math.exp(R2 * dt);
    springVal = Math.min(1, Math.max(0, targetD + c1 * e1 + c2 * e2));
    springVel = c1 * R1 * e1 + c2 * R2 * e2;

    drawCanvasFrame();
    updateTimelineStyles(springVal);

    if (Math.abs(targetD - springVal) > 0.0005 || Math.abs(springVel) > 0.001) {
      rafId = requestAnimationFrame(stepSpring);
    } else {
      springVal = targetD;
      springVel = 0;
      drawCanvasFrame();
      updateTimelineStyles(springVal);
      if (targetD >= 0.995 && settleTimer === null) {
        scheduleSettleComplete();
      }
    }
  };

  const scheduleStep = () => {
    if (introDone) {
      updateStaticLightProgress();
      return;
    }

    const curY = window.scrollY;
    const isScrollingUp = curY < prevScrollY;
    prevScrollY = curY;

    targetD = computeScrollD();
    if (isPastTrackBottom()) {
      springVal = 1;
      springVel = 0;
      completeIntro();
      return;
    }

    if (targetD >= 0.995 && springVal >= 0.985) {
      if (isScrollingUp) {
        completeIntro();
        return;
      }
      scheduleSettleComplete();
    } else if (settleTimer !== null) {
      window.clearTimeout(settleTimer);
      settleTimer = null;
    }

    if (rafId === null) {
      lastNow = performance.now();
      rafId = requestAnimationFrame(stepSpring);
    }
  };

  const onForceCompleteIntro = () => {
    if (!introDone) {
      springVal = 1;
      springVel = 0;
      completeIntro();
    }
  };

  const onResize = () => {
    if (introDone) {
      updateStaticLightProgress();
      return;
    }
    measureLayout();
    drawCanvasFrame(true);
    updateTimelineStyles(springVal);
    scheduleStep();
  };

  window.addEventListener('scroll', scheduleStep, { passive: true });
  window.addEventListener('resize', onResize, { passive: true });
  window.addEventListener('mercury:complete-intro', onForceCompleteIntro);

  measureLayout();
  targetD = computeScrollD();
  if (isPastTrackBottom()) {
    springVal = 1;
    springVel = 0;
    completeIntro();
  } else {
    springVal = targetD;
    seq.update(0.5);
    drawCanvasFrame(true);
    updateTimelineStyles(springVal);
  }

  if (document.fonts && 'ready' in document.fonts) {
    document.fonts.ready.then(() => {
      if (!introDone) {
        measureLayout();
        updateTimelineStyles(springVal);
      }
    });
  }

  cleanupListeners = () => {
    window.removeEventListener('scroll', scheduleStep);
    window.removeEventListener('resize', onResize);
    window.removeEventListener('mercury:complete-intro', onForceCompleteIntro);
    if (settleTimer !== null) {
      window.clearTimeout(settleTimer);
      settleTimer = null;
    }
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    seq.dispose();
  };
});

onBeforeUnmount(() => {
  cleanupListeners?.();
  cleanupListeners = null;
});
</script>

<template>
  <div ref="trackRef" id="hero-pin-track" class="hero-pin-track">
    <section id="hero" class="hero-section" aria-label="Sinematik Hero PT Agung Wijaya Nitya">
      <div class="hero-stage-box">
        <div class="hero-media-wrap" aria-hidden="true">
          <img
            src="/films/hero-seq/f_001.webp?r=veo24"
            alt="Visual sinematik pengadaan perangkat IT PT Agung Wijaya Nitya"
            class="hero-start-frame"
            loading="eager"
            fetchpriority="high"
          />
          <canvas ref="canvasRef" id="hero-canvas" class="hero-canvas"></canvas>
          <div class="hero-top-scrim"></div>
        </div>

        <!-- Sharp Editorial Copy & CTAs Overlay -->
        <div class="hero-copy-shell">
          <div ref="contentBlockRef" id="hero-content-block" class="hero-content-block">
            <div class="hero-badge">
              <span>{{ s('hero_badge', 'PENYEDIA AKTIF UMKK · INAPROC LKPP') }}</span>
            </div>
            <h1 class="hero-title">
              <span>{{ s('hero_title_line1', 'Pengadaan') }}</span>
              <span>{{ s('hero_title_line2', 'Perangkat IT dan') }}</span>
              <span>{{ s('hero_title_line3', 'Perlengkapan Institusi') }}</span>
            </h1>
            <p class="hero-subhead">
              {{ s('hero_subhead', 'Dukungan untuk kebutuhan teknologi dan operasional bisnis maupun institusi.') }}
            </p>
            <div class="hero-cta-group">
              <a href="#kontak" class="hero-btn-primary">
                <span>{{ s('hero_cta_primary', 'Minta Penawaran') }}</span>
              </a>
              <a href="#katalog" class="hero-btn-secondary">
                <span>{{ s('hero_cta_secondary', 'Buka Katalog INAPROC ↗') }}</span>
              </a>
            </div>
          </div>
        </div>

        <div class="hero-bottom-note">
          {{ s('hero_bottom_note', 'PT Agung Wijaya Nitya · Kabupaten Badung, Bali · Katalog Resmi INAPROC LKPP') }}
        </div>
      </div>

      <!-- Real #pilar section mounted inside 4K laptop screen, zooming 1:1 on scroll -->
      <div ref="portalRef" id="hero-laptop-portal" class="hero-laptop-portal">
        <section
          ref="pilarRef"
          id="pilar"
          class="pilar-portal-section"
          aria-labelledby="pilar-heading"
        >
          <div id="layanan" style="position: absolute; top: -75px"></div>
          <BidangUtamaGallery
            :items="pilarItems"
            :eyebrow="s('pilar_eyebrow', 'BIDANG UTAMA')"
            :title="s('pilar_title', 'Fokus layanan dan pengadaan institusi.')"
            :subhead="s('pilar_subhead', 'Penyediaan infrastruktur fisik komputasi, proteksi daya, dan sarana operasional kantor instansi.')"
            :intro-done="isIntroDone"
          />
        </section>
        <div ref="sheenRef" class="hlp-sheen" aria-hidden="true"></div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.hero-pin-track {
  position: relative;
  width: 100%;
  height: 340vh;
  background: #171721;
  overflow-anchor: none;
  --hero-scrim-opacity: 1;
  --hero-copy-opacity: 1;
}

.hero-section {
  position: sticky;
  top: 0;
  width: 100%;
  height: 100vh;
  height: 100svh;
  min-height: 620px;
  overflow: hidden;
  background: #171721;
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
  margin: 0;
  padding: 0;
  z-index: 10;
}

.hero-stage-box {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.hero-media-wrap {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  overflow: hidden;
  z-index: 1;
  pointer-events: none;
}

.hero-start-frame {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center center;
  display: block;
  pointer-events: none;
  z-index: 1;
}

canvas.hero-canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  display: block;
  pointer-events: none;
  z-index: 2;
}

.hero-top-scrim {
  position: absolute;
  inset: 0;
  z-index: 3;
  pointer-events: none;
  background:
    radial-gradient(
      ellipse 70% 56% at 50% 48%,
      rgba(15, 17, 26, 0.46) 0%,
      rgba(15, 17, 26, 0.2) 55%,
      transparent 100%
    ),
    linear-gradient(
      to bottom,
      rgba(15, 17, 26, 0.62) 0%,
      rgba(15, 17, 26, 0.18) 38%,
      rgba(15, 17, 26, 0.12) 72%,
      rgba(15, 17, 26, 0.58) 100%
    );
  opacity: var(--hero-scrim-opacity);
}

.hero-laptop-portal {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  z-index: 4;
  pointer-events: none;
  overflow: hidden;
  background: var(--landing-pilar-bg);
  opacity: 0;
  will-change: clip-path, opacity;
  transform: translateZ(0);
}

.hero-laptop-portal.is-interactive {
  pointer-events: auto;
  z-index: 12;
}

.pilar-portal-section {
  position: absolute;
  left: 0;
  top: 0;
  width: 100%;
  min-height: 100%;
  display: block;
  background: var(--landing-pilar-bg);
  color: var(--landing-text-primary);
  border-bottom: 0;
  padding: 0;
  overflow: hidden;
  text-align: left;
  transform: translate3d(0, 0, 0) scale(1);
  transform-origin: 0 0;
  will-change: transform;
}

.pilar-container {
  width: 100%;
  max-width: 1200px;
  margin: 0 auto;
}

.pilar-eyebrow {
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--brand-primary);
  margin-bottom: 0.75rem;
}

.pilar-section-title {
  font-size: clamp(1.75rem, 3.2vw, 2.625rem);
  font-weight: 500;
  line-height: 1.15;
  letter-spacing: -0.02em;
  color: var(--landing-text-primary);
  margin: 0 0 0.75rem;
  max-width: 820px;
}

.pilar-section-subhead {
  font-size: 1rem;
  line-height: 1.5;
  color: var(--landing-text-secondary);
  max-width: 680px;
  margin: 0 0 clamp(1.5rem, 3vh, 2.5rem);
}

.pilar-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 1.25rem;
}

.pilar-card {
  background: var(--landing-surface);
  border: 1px solid var(--landing-border-subtle);
  border-radius: 16px;
  padding: 1.75rem;
  min-height: 220px;
  box-shadow: 0 2px 10px rgba(23, 23, 33, 0.03);
  transition: transform 0.25s cubic-bezier(0.22, 1, 0.36, 1),
    border-color 0.25s cubic-bezier(0.22, 1, 0.36, 1),
    box-shadow 0.25s cubic-bezier(0.22, 1, 0.36, 1);
  display: flex;
  flex-direction: column;
}

.pilar-card:hover {
  transform: translateY(-2px);
  border-color: var(--landing-border-strong);
  box-shadow: 0 8px 24px rgba(23, 23, 33, 0.06);
}

.pilar-card-num {
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 0.05em;
  color: var(--brand-primary);
  margin-bottom: 0.9rem;
}

.pilar-card-title {
  font-size: 1.25rem;
  font-weight: 600;
  line-height: 1.3;
  color: var(--landing-text-primary);
  margin: 0 0 0.65rem;
}

.pilar-card-desc {
  font-size: 0.95rem;
  line-height: 1.5;
  color: var(--landing-text-secondary);
  margin: 0;
}

.hlp-sheen {
  position: absolute;
  inset: 0;
  z-index: 2;
  pointer-events: none;
  background: linear-gradient(
    132deg,
    rgba(255, 255, 255, 0.22) 0%,
    rgba(255, 255, 255, 0.05) 34%,
    transparent 58%,
    rgba(23, 23, 33, 0.06) 100%
  );
  opacity: 1;
  will-change: opacity;
}

.hero-copy-shell {
  position: relative;
  z-index: 10;
  margin: 0 auto;
  padding: 0 1.5rem;
  max-width: 720px;
  pointer-events: none;
}

.hero-content-block {
  position: relative;
  z-index: 1;
  background: transparent;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  pointer-events: auto;
  opacity: var(--hero-copy-opacity);
  transform: translate3d(0, calc((1 - var(--hero-copy-opacity)) * -24px), 0);
  will-change: opacity, transform;
}

.hero-content-block.is-hidden-copy {
  pointer-events: none;
}

.hero-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 1.25rem;
  font-size: 0.75rem;
  font-weight: 500;
  letter-spacing: 0.06em;
  color: #ededf3;
  text-transform: uppercase;
}

.hero-title {
  font-size: clamp(2.5rem, 4.8vw, 4.0625rem);
  font-weight: 500;
  line-height: 1.1;
  letter-spacing: -0.02em;
  color: #ffffff;
  margin: 0 0 1.35rem;
  text-shadow: 0 2px 24px rgba(15, 17, 26, 0.42);
}

.hero-title span {
  display: block;
}

.hero-subhead {
  font-size: clamp(1rem, 1.2vw, 1.125rem);
  font-weight: 400;
  line-height: 1.4;
  color: #ededf3;
  margin: 0 auto 2rem;
  max-width: 540px;
}

.hero-cta-group {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 0.85rem;
}

.hero-btn-primary {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0.85rem 1.75rem;
  border-radius: 999px;
  background: var(--brand-primary);
  color: var(--brand-white);
  font-size: 0.9375rem;
  font-weight: 500;
  text-decoration: none;
  transition: background 0.2s ease, transform 0.2s ease;
}

.hero-btn-primary:hover {
  background: var(--brand-primary-hover);
  transform: translateY(-1px);
}

.hero-btn-primary:focus-visible,
.hero-btn-secondary:focus-visible {
  outline: 2px solid var(--brand-white);
  outline-offset: 3px;
}

.hero-btn-secondary {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0.85rem 1.55rem;
  border-radius: 999px;
  border: 1px solid rgba(237, 237, 243, 0.28);
  background: rgba(23, 23, 33, 0.56);
  color: #ededf3;
  font-size: 0.9375rem;
  font-weight: 500;
  text-decoration: none;
  transition: border-color 0.2s ease, background 0.2s ease;
}

.hero-btn-secondary:hover {
  border-color: rgba(237, 237, 243, 0.55);
  background: rgba(30, 30, 42, 0.82);
}

.hero-bottom-note {
  position: absolute;
  left: 50%;
  bottom: clamp(1rem, 3vh, 1.75rem);
  transform: translateX(-50%);
  z-index: 9;
  font-size: 0.75rem;
  letter-spacing: 0.03em;
  color: rgba(237, 237, 243, 0.8);
  white-space: nowrap;
  pointer-events: none;
  opacity: var(--hero-copy-opacity);
}

/* ── ONE-SHOT INTRO DONE: Normal Static 1-Screen Hero -> #pilar -> #katalog ── */
.hero-pin-track.is-intro-done {
  height: auto !important;
  --hero-copy-opacity: 1 !important;
  --hero-scrim-opacity: 1 !important;
}

.hero-pin-track.is-intro-done .hero-section {
  position: relative !important;
  height: auto !important;
  min-height: 0 !important;
  display: flex !important;
  flex-direction: column !important;
  overflow: visible !important;
}

.hero-pin-track.is-intro-done .hero-stage-box {
  position: relative !important;
  inset: auto !important;
  width: 100% !important;
  height: 100vh !important;
  height: 100svh !important;
  min-height: 620px !important;
  flex-shrink: 0 !important;
  overflow: hidden !important;
}

.hero-pin-track.is-intro-done canvas.hero-canvas,
.hero-pin-track.is-intro-done .hlp-sheen {
  display: none !important;
}

.hero-pin-track.is-intro-done .hero-start-frame {
  opacity: 1 !important;
  display: block !important;
}

.hero-pin-track.is-intro-done .hero-content-block {
  opacity: 1 !important;
  transform: none !important;
  pointer-events: auto !important;
}

.hero-pin-track.is-intro-done .hero-bottom-note,
.hero-pin-track.is-intro-done .hero-top-scrim {
  opacity: 1 !important;
}

.hero-pin-track.is-intro-done .hero-laptop-portal {
  position: relative !important;
  left: auto !important;
  top: auto !important;
  width: 100% !important;
  height: auto !important;
  opacity: 1 !important;
  border-radius: 0 !important;
  clip-path: none !important;
  pointer-events: auto !important;
  z-index: 4 !important;
  overflow: visible !important;
}

.hero-pin-track.is-intro-done .pilar-portal-section {
  position: relative !important;
  left: auto !important;
  top: auto !important;
  transform: none !important;
  width: 100% !important;
  min-height: 0 !important;
  display: block !important;
  padding: 0 !important;
  overflow: visible !important;
  border-bottom: 0 !important;
}

@media (max-width: 1080px) {
  .pilar-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 1rem;
  }
  .pilar-card {
    min-height: 0;
  }
}

@media (max-width: 960px) {
  .hero-pin-track {
    height: 260vh;
  }
  .hero-section {
    height: 100svh;
    min-height: 580px;
  }
  .hero-pin-track.is-intro-done .hero-stage-box {
    min-height: 580px !important;
  }
}

@media (max-width: 640px) {
  .pilar-portal-section {
    padding: 0;
  }
  .hero-pin-track.is-intro-done .pilar-portal-section {
    padding: 0 !important;
  }
  .pilar-eyebrow {
    margin-bottom: 0.45rem;
  }
  .pilar-section-title {
    font-size: 1.5rem;
    margin-bottom: 0.45rem;
  }
  .pilar-section-subhead {
    font-size: 0.875rem;
    margin-bottom: 1.1rem;
  }
  .pilar-grid {
    grid-template-columns: 1fr;
    gap: 0.65rem;
  }
  .pilar-card {
    padding: 0.85rem 1rem;
    border-radius: 12px;
  }
  .pilar-card-num {
    font-size: 0.6875rem;
    margin-bottom: 0.35rem;
  }
  .pilar-card-title {
    font-size: 1rem;
    margin-bottom: 0.25rem;
  }
  .pilar-card-desc {
    font-size: 0.8125rem;
    line-height: 1.4;
  }
  .hero-copy-shell {
    padding: 0 1.25rem;
  }
  .hero-content-block {
    padding-bottom: 2.5rem;
  }
  .hero-title {
    font-size: 2.35rem;
    line-height: 1.08;
  }
  .hero-bottom-note {
    font-size: 0.6875rem;
    white-space: normal;
    width: 90%;
    text-align: center;
  }
}

@media (prefers-reduced-motion: reduce) {
  .hero-pin-track {
    height: auto !important;
  }
  .hero-section {
    position: relative !important;
    height: auto !important;
    display: flex !important;
    flex-direction: column !important;
    overflow: visible !important;
  }
  .hero-stage-box {
    position: relative !important;
    inset: auto !important;
    width: 100% !important;
    height: 100vh !important;
    height: 100svh !important;
    min-height: 580px !important;
    flex-shrink: 0 !important;
    overflow: hidden !important;
  }
  canvas.hero-canvas,
  .hlp-sheen {
    display: none !important;
  }
  .hero-laptop-portal {
    position: relative !important;
    left: auto !important;
    top: auto !important;
    width: 100% !important;
    height: auto !important;
    opacity: 1 !important;
    border-radius: 0 !important;
    clip-path: none !important;
    pointer-events: auto !important;
    display: block !important;
  }
  .pilar-portal-section {
    position: relative !important;
    left: auto !important;
    top: auto !important;
    transform: none !important;
    width: 100% !important;
    min-height: 0 !important;
    display: block !important;
    padding: 0 !important;
    border-bottom: 0 !important;
  }
  .hero-content-block,
  .hero-bottom-note,
  .hero-top-scrim {
    opacity: 1 !important;
    transform: none !important;
  }
}

@media (prefers-reduced-motion: reduce) and (max-width: 640px) {
  .pilar-portal-section {
    padding: 0 !important;
  }
}
</style>
