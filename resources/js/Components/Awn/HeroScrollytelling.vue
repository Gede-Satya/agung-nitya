<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue';
import { AWN_HERO_IMAGE } from './data';

const props = defineProps<{
  reducedMotion: boolean;
}>();

defineEmits<{
  (e: 'navigate', target: string): void;
  (e: 'openRfq'): void;
}>();

const heroEl = ref<HTMLElement | null>(null);
const heroCv = ref<HTMLCanvasElement | null>(null);
const cellsCv = ref<HTMLCanvasElement | null>(null);

const introDone = ref(false);
const cellsHidden = ref(false);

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
let heroImg: HTMLImageElement | null = null;
let heroImgReady = false;

let pShow = 0;
let lastDrawnP = -1;
let lastFrameTime = 0;

let revealStartTime = 0;
let revealActive = false;
let revealTotalDur = 0;
let timers: number[] = [];

function clamp(v: number, min = 0, max = 1): number {
  return Math.max(min, Math.min(max, v));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function smoothstep(t: number): number {
  const c = clamp(t);
  return c * c * (3 - 2 * c);
}

const copyAStyle = ref<{ opacity: string; filter: string }>({ opacity: '1', filter: 'blur(0px)' });
const copyBStyle = ref<{ opacity: string; filter: string; pointerEvents: 'auto' | 'none' }>({
  opacity: '0',
  filter: 'blur(6px)',
  pointerEvents: 'none',
});
const scrimLOpacity = ref(1);
const scrimROpacity = ref(0);

function resize() {
  vw = window.innerWidth;
  vh = window.innerHeight;
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  isMobile = vw <= 820 || vh > vw;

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

  lastDrawnP = -1;
  drawBlueprint(pShow);
}

interface IsoBoxOpts {
  cx: number;
  cy: number;
  w: number;
  d: number;
  h: number;
  fillTop: string;
  fillLeft: string;
  fillRight: string;
  stroke: string;
  fillAlpha: number;
  strokeAlpha: number;
}

function isoPoint(x: number, y: number, z: number, ox: number, oy: number, s: number): [number, number] {
  const cos = 0.866;
  const sin = 0.5;
  return [ox + (x - y) * cos * s, oy + ((x + y) * sin - z) * s];
}

function drawIsoPoly(
  ctx: CanvasRenderingContext2D,
  pts: Array<[number, number]>,
  fill?: string,
  stroke?: string,
  lineWidth = 1,
) {
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
}

function drawIsoBox(ctx: CanvasRenderingContext2D, ox: number, oy: number, s: number, opts: IsoBoxOpts) {
  const hw = opts.w / 2;
  const hd = opts.d / 2;
  const x0 = opts.cx - hw;
  const x1 = opts.cx + hw;
  const y0 = opts.cy - hd;
  const y1 = opts.cy + hd;
  const z0 = 0;
  const z1 = opts.h;

  const p000 = isoPoint(x0, y0, z0, ox, oy, s);
  const p100 = isoPoint(x1, y0, z0, ox, oy, s);
  const p110 = isoPoint(x1, y1, z0, ox, oy, s);
  const p010 = isoPoint(x0, y1, z0, ox, oy, s);
  const p001 = isoPoint(x0, y0, z1, ox, oy, s);
  const p101 = isoPoint(x1, y0, z1, ox, oy, s);
  const p111 = isoPoint(x1, y1, z1, ox, oy, s);
  const p011 = isoPoint(x0, y1, z1, ox, oy, s);

  if (opts.fillAlpha > 0.01) {
    ctx.save();
    ctx.globalAlpha = opts.fillAlpha;
    drawIsoPoly(ctx, [p010, p110, p111, p011], opts.fillLeft);
    drawIsoPoly(ctx, [p100, p110, p111, p101], opts.fillRight);
    drawIsoPoly(ctx, [p001, p101, p111, p011], opts.fillTop);
    ctx.restore();
  }

  if (opts.strokeAlpha > 0.01) {
    ctx.save();
    ctx.globalAlpha = opts.strokeAlpha;
    ctx.strokeStyle = opts.stroke;
    ctx.lineWidth = 1.15;
    drawIsoPoly(ctx, [p010, p110, p111, p011], undefined, opts.stroke, 1.1);
    drawIsoPoly(ctx, [p100, p110, p111, p101], undefined, opts.stroke, 1.1);
    drawIsoPoly(ctx, [p001, p101, p111, p011], undefined, opts.stroke, 1.2);
    // Faint hidden rear edge for blueprint feel
    if (opts.fillAlpha < 0.7) {
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(p000[0], p000[1]);
      ctx.lineTo(p100[0], p100[1]);
      ctx.moveTo(p000[0], p000[1]);
      ctx.lineTo(p010[0], p010[1]);
      ctx.moveTo(p000[0], p000[1]);
      ctx.lineTo(p001[0], p001[1]);
      ctx.stroke();
    }
    ctx.restore();
  }
}

function drawHeroPhoto(ctx: CanvasRenderingContext2D, p: number): boolean {
  if (!heroImg || !heroImgReady || !heroImg.naturalWidth || !heroImg.naturalHeight) {
    return false;
  }

  const buildP = smoothstep(clamp(p / 0.42));
  const panP = smoothstep(clamp((p - 0.42) / 0.58));

  ctx.clearRect(0, 0, vw, vh);
  ctx.fillStyle = '#F2F5F8';
  ctx.fillRect(0, 0, vw, vh);

  const imgRatio = heroImg.naturalWidth / heroImg.naturalHeight;
  const viewRatio = vw / Math.max(1, vh);
  let drawW = vw;
  let drawH = vh;
  if (viewRatio > imgRatio) {
    drawW = vw;
    drawH = vw / imgRatio;
  } else {
    drawH = vh;
    drawW = vh * imgRatio;
  }

  const zoom = isMobile ? lerp(1.0, 1.14, p) : lerp(1.0, 1.07, buildP) * lerp(1.0, 1.16, panP);
  const w = drawW * zoom;
  const h = drawH * zoom;

  const baseDx = (vw - w) * 0.5;
  const baseDy = (vh - h) * 0.5;

  // Desktop shifts the photo cluster from right side -> left side as user scrolls past 0.42
  const dx = isMobile ? baseDx : baseDx + vw * lerp(0.08, -0.22, panP);
  const dy = isMobile ? Math.min(0, baseDy * 0.45 - vh * 0.08) : baseDy;

  ctx.save();
  ctx.drawImage(heroImg, dx, dy, w, h);

  // Subtle architectural blueprint guide lines that settle as the photo reveals
  const lineAlpha = lerp(0.28, 0.06, buildP);
  if (lineAlpha > 0.02) {
    ctx.strokeStyle = '#1D4ED8';
    ctx.globalAlpha = lineAlpha;
    ctx.lineWidth = 1;
    const gx = isMobile ? vw * 0.5 : vw * lerp(0.72, 0.34, panP);
    const gy = isMobile ? vh * 0.32 : vh * 0.5;
    ctx.beginPath();
    ctx.moveTo(gx - 120, gy);
    ctx.lineTo(gx + 120, gy);
    ctx.moveTo(gx, gy - 90);
    ctx.lineTo(gx, gy + 90);
    ctx.stroke();
    ctx.strokeRect(gx - 56, gy - 56, 112, 112);
  }
  ctx.restore();

  if (!isMobile && panP > 0.01) {
    const feather = ctx.createLinearGradient(vw * 0.38, 0, vw * 0.72, 0);
    feather.addColorStop(0, 'rgba(242, 245, 248, 0)');
    feather.addColorStop(0.55, `rgba(242, 245, 248, ${(panP * 0.78).toFixed(3)})`);
    feather.addColorStop(1, `rgba(242, 245, 248, ${(panP * 0.96).toFixed(3)})`);
    ctx.fillStyle = feather;
    ctx.fillRect(0, 0, vw, vh);
  }

  return true;
}

function drawBlueprint(p: number) {
  const ctx = heroCtx;
  if (!ctx) return;

  if (drawHeroPhoto(ctx, p)) {
    return;
  }

  ctx.clearRect(0, 0, vw, vh);
  ctx.fillStyle = '#F2F5F8';
  ctx.fillRect(0, 0, vw, vh);

  const buildP = smoothstep(clamp(p / 0.42));
  const panP = smoothstep(clamp((p - 0.42) / 0.58));

  const baseScale = Math.min(vw / 1440, vh / 900);
  const scale = isMobile
    ? Math.max(0.56, baseScale * 1.45) * lerp(0.95, 1.08, panP)
    : baseScale * lerp(1.0, 1.28, panP);

  const ox = isMobile ? vw * 0.52 : vw * lerp(0.69, 0.36, panP);
  const oy = isMobile ? vh * lerp(0.37, 0.33, panP) : vh * lerp(0.58, 0.56, panP);

  // Subtle radial atmosphere wash under the cluster
  const grad = ctx.createRadialGradient(ox, oy + 20 * scale, 10, ox, oy + 20 * scale, 340 * scale);
  grad.addColorStop(0, 'rgba(29, 78, 216, 0.08)');
  grad.addColorStop(1, 'rgba(242, 245, 248, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, vw, vh);

  // Isometric architectural floor grid
  const gridAlpha = lerp(0.36, 0.72, buildP);
  ctx.save();
  ctx.strokeStyle = '#DCE6F0';
  ctx.lineWidth = 1;
  ctx.globalAlpha = gridAlpha;
  const extent = 260;
  const step = 43.33;
  for (let i = -extent; i <= extent; i += step) {
    const a = isoPoint(i, -extent, 0, ox, oy, scale);
    const b = isoPoint(i, extent, 0, ox, oy, scale);
    ctx.beginPath();
    ctx.moveTo(a[0], a[1]);
    ctx.lineTo(b[0], b[1]);
    ctx.stroke();

    const c = isoPoint(-extent, i, 0, ox, oy, scale);
    const d = isoPoint(extent, i, 0, ox, oy, scale);
    ctx.beginPath();
    ctx.moveTo(c[0], c[1]);
    ctx.lineTo(d[0], d[1]);
    ctx.stroke();
  }
  ctx.restore();

  // Architectural floor shadow polygon forming as solid fills emerge
  if (buildP > 0.08) {
    ctx.save();
    ctx.globalAlpha = lerp(0, 0.12, buildP);
    const sPts = [
      isoPoint(-190, -140, 0, ox, oy, scale),
      isoPoint(190, -140, 0, ox, oy, scale),
      isoPoint(205, 160, 0, ox, oy, scale),
      isoPoint(-170, 165, 0, ox, oy, scale),
    ];
    drawIsoPoly(ctx, sPts, '#0F172A');
    ctx.restore();
  }

  // Network bus traces connecting server, workstation, printer, and node
  const busAlpha = smoothstep(clamp((buildP - 0.18) / 0.6));
  if (busAlpha > 0.01) {
    ctx.save();
    ctx.strokeStyle = '#1D4ED8';
    ctx.globalAlpha = busAlpha * 0.72;
    ctx.lineWidth = 1.6;
    const routes: Array<Array<[number, number, number]>> = [
      [
        [-20, -40, 4],
        [95, -40, 4],
        [95, 55, 4],
      ],
      [
        [-20, 10, 4],
        [-115, 10, 4],
        [-115, 85, 4],
      ],
      [
        [30, 35, 4],
        [30, 120, 4],
        [105, 120, 4],
      ],
    ];
    routes.forEach((r) => {
      ctx.beginPath();
      r.forEach((pt, idx) => {
        const sp = isoPoint(pt[0], pt[1], pt[2], ox, oy, scale);
        if (idx === 0) ctx.moveTo(sp[0], sp[1]);
        else ctx.lineTo(sp[0], sp[1]);
      });
      ctx.stroke();

      const end = isoPoint(r[r.length - 1][0], r[r.length - 1][1], r[r.length - 1][2], ox, oy, scale);
      ctx.beginPath();
      ctx.fillStyle = '#3B82F6';
      ctx.arc(end[0], end[1], 3.4 * scale, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
  }

  // 1. Companion Server Rack (rear)
  const rackFill = smoothstep(clamp((buildP - 0.05) / 0.65));
  drawIsoBox(ctx, ox, oy, scale, {
    cx: -90,
    cy: -75,
    w: 74,
    d: 82,
    h: 175 * lerp(0.86, 1, buildP),
    fillTop: '#DCE6F0',
    fillLeft: '#CBD7E6',
    fillRight: '#94A6BC',
    stroke: '#5B6B7F',
    fillAlpha: rackFill * 0.9,
    strokeAlpha: lerp(0.5, 0.85, buildP),
  });

  // 2. Primary Server Rack (focal centerpiece)
  const mainH = 215 * lerp(0.88, 1, buildP);
  drawIsoBox(ctx, ox, oy, scale, {
    cx: -5,
    cy: -45,
    w: 92,
    d: 96,
    h: mainH,
    fillTop: '#FFFFFF',
    fillLeft: '#DCE6F0',
    fillRight: '#0F172A',
    stroke: '#5B6B7F',
    fillAlpha: rackFill * 0.96,
    strokeAlpha: lerp(0.58, 0.92, buildP),
  });

  // Server rack blades & glowing cobalt LEDs on right face
  const ledAlpha = smoothstep(clamp((buildP - 0.28) / 0.55));
  if (ledAlpha > 0.01) {
    ctx.save();
    for (let i = 0; i < 7; i++) {
      const z = 24 + i * 24;
      const a = isoPoint(41, -85, z, ox, oy, scale);
      const b = isoPoint(41, -5, z, ox, oy, scale);
      ctx.strokeStyle = '#5B6B7F';
      ctx.globalAlpha = ledAlpha * 0.72;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(a[0], a[1]);
      ctx.lineTo(b[0], b[1]);
      ctx.stroke();

      const ledPos = isoPoint(41, -76, z + 6, ox, oy, scale);
      ctx.fillStyle = i % 2 === 0 ? '#3B82F6' : '#1D4ED8';
      ctx.globalAlpha = ledAlpha * (i === 1 || i === 4 ? 1 : 0.72);
      ctx.beginPath();
      ctx.arc(ledPos[0], ledPos[1], 2.9 * scale, 0, Math.PI * 2);
      ctx.fill();

      const barA = isoPoint(41, -64, z + 6, ox, oy, scale);
      const barB = isoPoint(41, -24, z + 6, ox, oy, scale);
      ctx.strokeStyle = '#DCE6F0';
      ctx.globalAlpha = ledAlpha * 0.5;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(barA[0], barA[1]);
      ctx.lineTo(barB[0], barB[1]);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 3. Workstation Desk & Monitor Module (left foreground)
  drawIsoBox(ctx, ox, oy, scale, {
    cx: -118,
    cy: 75,
    w: 98,
    d: 58,
    h: 42,
    fillTop: '#FFFFFF',
    fillLeft: '#DCE6F0',
    fillRight: '#B8C7D9',
    stroke: '#5B6B7F',
    fillAlpha: smoothstep(clamp((buildP - 0.14) / 0.65)) * 0.94,
    strokeAlpha: 0.78,
  });
  // Display panel on workstation
  drawIsoBox(ctx, ox, oy, scale, {
    cx: -120,
    cy: 58,
    w: 58,
    d: 8,
    h: 82,
    fillTop: '#1D4ED8',
    fillLeft: '#0F172A',
    fillRight: '#1E3A8A',
    stroke: '#1D4ED8',
    fillAlpha: smoothstep(clamp((buildP - 0.25) / 0.55)) * 0.92,
    strokeAlpha: 0.9,
  });

  // 4. Multifunction Printer Unit (right midground)
  drawIsoBox(ctx, ox, oy, scale, {
    cx: 108,
    cy: 55,
    w: 84,
    d: 72,
    h: 76,
    fillTop: '#FFFFFF',
    fillLeft: '#DCE6F0',
    fillRight: '#94A6BC',
    stroke: '#5B6B7F',
    fillAlpha: smoothstep(clamp((buildP - 0.18) / 0.65)) * 0.94,
    strokeAlpha: 0.8,
  });
  // Printer top scanner lid accent
  drawIsoBox(ctx, ox, oy, scale, {
    cx: 108,
    cy: 55,
    w: 76,
    d: 64,
    h: 86,
    fillTop: '#DCE6F0',
    fillLeft: '#CBD7E6',
    fillRight: '#1D4ED8',
    stroke: '#5B6B7F',
    fillAlpha: smoothstep(clamp((buildP - 0.3) / 0.55)) * 0.52,
    strokeAlpha: 0.75,
  });

  // 5. Network Node Cube (foreground right)
  drawIsoBox(ctx, ox, oy, scale, {
    cx: 112,
    cy: 128,
    w: 38,
    d: 38,
    h: 34,
    fillTop: '#3B82F6',
    fillLeft: '#1D4ED8',
    fillRight: '#0F172A',
    stroke: '#1D4ED8',
    fillAlpha: smoothstep(clamp((buildP - 0.26) / 0.5)) * 0.95,
    strokeAlpha: 0.95,
  });

  // Dimension ticks & blueprint crosshair annotations
  ctx.save();
  ctx.strokeStyle = '#5B6B7F';
  ctx.globalAlpha = lerp(0.28, 0.52, buildP);
  ctx.lineWidth = 1;
  const topAnchor = isoPoint(-5, -45, mainH + 18, ox, oy, scale);
  const sideTick = [topAnchor[0] + 54 * scale, topAnchor[1] - 18 * scale];
  ctx.beginPath();
  ctx.moveTo(topAnchor[0], topAnchor[1]);
  ctx.lineTo(sideTick[0], sideTick[1]);
  ctx.lineTo(sideTick[0] + 28 * scale, sideTick[1]);
  ctx.stroke();

  ctx.fillStyle = '#5B6B7F';
  ctx.font = `500 ${Math.max(10, Math.round(10.5 * scale))}px "Inter Tight", sans-serif`;
  ctx.fillText('RACK-UNIT / AWN', sideTick[0] + 34 * scale, sideTick[1] + 4 * scale);

  const nodeAnchor = isoPoint(112, 128, 42, ox, oy, scale);
  ctx.fillStyle = '#1D4ED8';
  ctx.beginPath();
  ctx.arc(nodeAnchor[0], nodeAnchor[1], 2.6 * scale, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawCellsReveal(now: number) {
  if (!revealActive || !cellsCtx || cellsHidden.value) return;

  const cols = isMobile ? 5 : 10;
  const colDur = 280;
  const stagger = isMobile ? 90 : 52;
  const elapsed = now - revealStartTime;
  const colW = vw / cols;

  cellsCtx.clearRect(0, 0, vw, vh);
  cellsCtx.fillStyle = '#F7FAFC';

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

function tick(now: number) {
  if (revealActive) {
    drawCellsReveal(now);
  }

  const el = heroEl.value;
  if (!el) return;

  const rect = el.getBoundingClientRect();
  const scrollable = Math.max(1, rect.height - vh);
  const raw = clamp(-rect.top / scrollable);
  const heroP = clamp(raw / 0.82);

  const dt = lastFrameTime ? clamp((now - lastFrameTime) / 1000, 0.001, 0.05) : 0.016;
  lastFrameTime = now;

  if (rect.bottom < -50 || rect.top > vh + 50) {
    const target = rect.top > 0 ? 0 : 1;
    if (Math.abs(lastDrawnP - target) > 0.001) {
      pShow = target;
      lastDrawnP = target;
      drawBlueprint(pShow);
      updateCopyState(pShow);
    }
    return;
  }

  if (props.reducedMotion) {
    pShow = heroP;
  } else {
    const factor = 1 - Math.exp(-5.5 * dt);
    const step = clamp((heroP - pShow) * factor, -0.028, 0.028);
    pShow = clamp(pShow + step);
  }

  if (Math.abs(pShow - lastDrawnP) > 0.0004 || lastDrawnP < 0) {
    lastDrawnP = pShow;
    drawBlueprint(pShow);
    updateCopyState(pShow);
  }
}

function updateCopyState(p: number) {
  // Copy A fades out 0.38 -> 0.54
  const aOut = smoothstep(clamp((p - 0.38) / (0.54 - 0.38)));
  const a = 1 - aOut;
  copyAStyle.value = {
    opacity: a.toFixed(3),
    filter: a >= 0.995 ? 'none' : `blur(${((1 - a) * 6).toFixed(2)}px)`,
  };

  // Copy B fades in 0.56 -> 0.78
  const b = smoothstep(clamp((p - 0.56) / (0.78 - 0.56)));
  copyBStyle.value = {
    opacity: b.toFixed(3),
    filter: b >= 0.995 ? 'none' : `blur(${((1 - b) * 6).toFixed(2)}px)`,
    pointerEvents: p > 0.64 ? 'auto' : 'none',
  };

  // Desktop left scrim fades out as photo shifts left; right scrim fades in for Copy B
  scrimLOpacity.value = 1 - smoothstep(clamp((p - 0.36) / (0.56 - 0.36)));
  scrimROpacity.value = smoothstep(clamp((p - 0.48) / (0.72 - 0.48)));
}

onMounted(() => {
  heroImg = new Image();
  heroImg.decoding = 'async';
  heroImg.onload = () => {
    heroImgReady = true;
    lastDrawnP = -1;
    drawBlueprint(pShow);
  };
  heroImg.onerror = () => {
    heroImgReady = false;
  };
  heroImg.src = AWN_HERO_IMAGE;

  resize();
  updateCopyState(0);

  if (props.reducedMotion) {
    introDone.value = true;
    cellsHidden.value = true;
    return;
  }

  const cols = isMobile ? 5 : 10;
  const colDur = 280;
  const stagger = isMobile ? 90 : 52;
  revealTotalDur = (cols - 1) * stagger + colDur;

  if (cellsCtx) {
    cellsCtx.fillStyle = '#F7FAFC';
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
  timers.forEach((id) => window.clearTimeout(id));
  timers = [];
  if (heroImg) {
    heroImg.onload = null;
    heroImg.onerror = null;
    heroImg = null;
  }
});

defineExpose({ tick, resize });
</script>

<template>
  <section id="hero" ref="heroEl" class="awn-hero" :class="{ 'intro-done': introDone }">
    <div class="stick">
      <canvas id="heroCv" ref="heroCv" aria-hidden="true"></canvas>

      <div class="scrimL" :style="{ opacity: scrimLOpacity }" aria-hidden="true"></div>
      <div class="scrimR" :style="{ opacity: scrimROpacity }" aria-hidden="true"></div>
      <div class="scrim" aria-hidden="true"></div>

      <!-- Copy A -->
      <div class="awn-hero-copy awn-hero-copyA" :style="copyAStyle">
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

      <!-- Copy B -->
      <div class="awn-hero-copy awn-hero-copyB" :style="copyBStyle">
        <p class="awn-hero-lead">
          Terdaftar aktif di INAPROC, PaDi UMKM, dan LPSE dengan ketertiban legalitas, kepatuhan pajak, serta jaminan purnajual.
        </p>
        <p class="awn-hero-h" aria-hidden="false">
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

      <canvas
        v-show="!cellsHidden"
        id="cells"
        ref="cellsCv"
        aria-hidden="true"
      ></canvas>
    </div>
  </section>
</template>
