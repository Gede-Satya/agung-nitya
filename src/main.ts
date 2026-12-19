import { initCatalog3DSlider, closeCoreItemPage } from "./slider3d";
import { makeSequence } from "./sequence";

// ─────────────────────────────────────────────────────────────
// HEADER SCROLL TRANSITION
// Transparent at hero top, blurred solid backdrop once scrolled
// ─────────────────────────────────────────────────────────────
const siteHeader = document.getElementById("site-header");
const headerNavLinks = Array.from(document.querySelectorAll<HTMLAnchorElement>(".header-nav .nav-link"));
let navClickLockUntil = 0;
let navSyncTimer: number | null = null;

function setActiveNavHref(activeHref: string) {
  headerNavLinks.forEach((link) => {
    const isMatch = link.getAttribute("href") === activeHref;
    link.classList.toggle("is-active", isMatch);
    if (isMatch) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  });
}

function updateActiveNav(force = false) {
  if (!headerNavLinks.length) return;
  if (!force && performance.now() < navClickLockUntil) return;

  const triggerY = 140;
  const scrollBottom = window.scrollY + window.innerHeight;
  const docHeight = document.documentElement.scrollHeight;

  const kontakEl = document.getElementById("kontak");
  if (
    (kontakEl && kontakEl.getBoundingClientRect().top <= triggerY) ||
    (docHeight > window.innerHeight && scrollBottom >= docHeight - 24)
  ) {
    setActiveNavHref("#kontak");
    return;
  }

  const pengadaanEl = document.getElementById("pengadaan");
  if (pengadaanEl && pengadaanEl.getBoundingClientRect().top <= triggerY) {
    setActiveNavHref("#pengadaan");
    return;
  }

  const katalogEl = document.getElementById("katalog");
  if (katalogEl && katalogEl.getBoundingClientRect().top <= triggerY) {
    setActiveNavHref("#katalog");
    return;
  }

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const trackEl = document.getElementById("hero-pin-track");
  if (trackEl && !prefersReduced && !trackEl.classList.contains("is-intro-done")) {
    const scrollable = Math.max(0, trackEl.offsetHeight - window.innerHeight);
    if (scrollable > 0) {
      const progress = (window.scrollY - trackEl.offsetTop) / scrollable;
      setActiveNavHref(progress >= 0.85 ? "#pilar" : "#");
      return;
    }
  }

  const pilarEl = document.getElementById("pilar");
  if (pilarEl && pilarEl.getBoundingClientRect().top <= triggerY) {
    setActiveNavHref("#pilar");
    return;
  }

  setActiveNavHref("#");
}

function clearNavClickLock() {
  navClickLockUntil = 0;
}

function onScroll() {
  if (siteHeader) {
    if (window.scrollY > 40) {
      siteHeader.classList.add("scrolled");
    } else {
      siteHeader.classList.remove("scrolled");
    }
  }
  updateActiveNav();
}
window.addEventListener("scroll", onScroll, { passive: true });
window.addEventListener("resize", onScroll, { passive: true });
window.addEventListener("wheel", clearNavClickLock, { passive: true });
window.addEventListener("touchstart", clearNavClickLock, { passive: true });
onScroll();

// ─────────────────────────────────────────────────────────────
// SMOOTH SCROLL ANCHORS
// ─────────────────────────────────────────────────────────────
document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener("click", (e) => {
    const href = anchor.getAttribute("href");
    if (!href) return;

    const normalizedHref = href === "#hero" ? "#" : href === "#layanan" ? "#pilar" : href;
    if (headerNavLinks.some((link) => link.getAttribute("href") === normalizedHref)) {
      setActiveNavHref(normalizedHref);
      navClickLockUntil = performance.now() + 750;
      if (navSyncTimer !== null) {
        window.clearTimeout(navSyncTimer);
      }
      navSyncTimer = window.setTimeout(() => updateActiveNav(true), 800);
    }

    // If a dedicated core item page is open, close it first before scrolling to homepage sections
    if (document.body.classList.contains("item-page-open") && href !== "#kontak") {
      closeCoreItemPage(true);
    }

    if (href === "#") {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    const targetEl = document.querySelector(href);
    if (targetEl) {
      e.preventDefault();
      const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const trackEl = document.getElementById("hero-pin-track");
      if ((href === "#pilar" || href === "#layanan") && trackEl && !prefersReduced) {
        const settledY = trackEl.offsetTop + Math.max(0, trackEl.offsetHeight - window.innerHeight);
        window.scrollTo({
          top: settledY,
          behavior: "smooth",
        });
        return;
      }

      const headerOffset = 70;
      const elementPosition = targetEl.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
      window.scrollTo({
        top: offsetPosition,
        behavior: "smooth",
      });
    }
  });
});

// ─────────────────────────────────────────────────────────────
// INTERACTIVE FAQ ACCORDION
// ─────────────────────────────────────────────────────────────
document.querySelectorAll<HTMLElement>(".faq-item").forEach((item) => {
  const qEl = item.querySelector(".faq-q");
  if (qEl) {
    qEl.addEventListener("click", () => {
      const isOpen = item.classList.contains("open");
      document.querySelectorAll(".faq-item").forEach((el) => el.classList.remove("open"));
      if (!isOpen) {
        item.classList.add("open");
      }
    });
  }
});

// ─────────────────────────────────────────────────────────────
// 3D PERSPECTIVE CATALOG SLIDER INITIALIZATION
// ─────────────────────────────────────────────────────────────
initCatalog3DSlider();

// ─────────────────────────────────────────────────────────────
// MERCURY SCROLL-REVEAL CHOREOGRAPHY
// Measured, one-time upward reveal for cards & section headers
// ─────────────────────────────────────────────────────────────
function initMercuryScrollReveal() {
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const targets = document.querySelectorAll<HTMLElement>(
    ".content-section .section-eyebrow, .content-section .section-title, .content-section .section-subhead, .pilar-card, .step-card, .faq-item, .footer-cta-card"
  );

  if (prefersReduced || !("IntersectionObserver" in window)) {
    return;
  }

  targets.forEach((el) => {
    if (el.closest("#pilar")) return;
    el.classList.add("reveal-on-scroll");
    const parent = el.parentElement;
    if (parent && (parent.classList.contains("pilar-grid") || parent.classList.contains("steps-grid") || parent.classList.contains("faq-wrapper"))) {
      const siblings = Array.from(parent.children);
      const idx = siblings.indexOf(el);
      if (idx > 0) {
        el.style.transitionDelay = `${Math.min(idx * 75, 240)}ms`;
      }
    }
  });

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -36px 0px" }
  );

  targets.forEach((el) => observer.observe(el));
}

initMercuryScrollReveal();

// ─────────────────────────────────────────────────────────────
// MERCURY 60-120FPS SUB-FRAME BLENDED CANVAS SEQUENCE HERO
// Uses makeSequence() progressive WebP loader + analytical spring
// ─────────────────────────────────────────────────────────────
function mapRange(v: number, inMin: number, inMax: number, outMin: number, outMax: number): number {
  if (inMax === inMin) return outMax;
  const t = Math.min(1, Math.max(0, (v - inMin) / (inMax - inMin)));
  return outMin + t * (outMax - outMin);
}

function initMercuryHeroCanvas() {
  const trackEl = document.getElementById("hero-pin-track");
  const canvas = document.getElementById("hero-canvas") as HTMLCanvasElement | null;
  const contentBlock = document.getElementById("hero-content-block");
  const portalEl = document.getElementById("hero-laptop-portal") as HTMLElement | null;
  const pilarEl = document.getElementById("pilar") as HTMLElement | null;
  const sheenEl = document.getElementById("hero-laptop-sheen") as HTMLElement | null;
  if (!trackEl) return;

  const setTrackVars = (scrimOpacity: number, copyOpacity: number, blurPx: number) => {
    trackEl.style.setProperty("--hero-scrim-opacity", scrimOpacity.toFixed(4));
    trackEl.style.setProperty("--hero-copy-opacity", copyOpacity.toFixed(4));
    trackEl.style.setProperty("--hero-blur", `${blurPx.toFixed(2)}px`);
    if (contentBlock) {
      contentBlock.classList.toggle("is-hidden-copy", copyOpacity < 0.05);
    }
  };

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (prefersReduced || !canvas) {
    setTrackVars(1, 1, 8);
    return;
  }

  const ctx = canvas.getContext("2d", { alpha: false });
  if (!ctx) {
    setTrackVars(1, 1, 8);
    return;
  }

  const FRAME_COUNT = 160;
  const STAGE_A_END = 0.78;
  const STAGE_B_END = 0.96;
  const SRC_ASPECT = 16 / 9;

  // Measured normalized bounding boxes of the inner laptop screen (0-based frame indices 107..159 = f_108..f_160)
  const SCREEN_KEYS = [
    { f: 107, x: 0.4656, y: 0.3167, w: 0.0625, h: 0.0667 },
    { f: 111, x: 0.4625, y: 0.3222, w: 0.0688, h: 0.0722 },
    { f: 115, x: 0.4562, y: 0.3222, w: 0.0813, h: 0.0889 },
    { f: 119, x: 0.4500, y: 0.3222, w: 0.0938, h: 0.1056 },
    { f: 123, x: 0.4375, y: 0.3222, w: 0.1187, h: 0.1278 },
    { f: 127, x: 0.4219, y: 0.3111, w: 0.1531, h: 0.1667 },
    { f: 131, x: 0.4000, y: 0.3000, w: 0.1969, h: 0.2111 },
    { f: 135, x: 0.3656, y: 0.2778, w: 0.2656, h: 0.2833 },
    { f: 139, x: 0.3219, y: 0.2500, w: 0.3563, h: 0.3778 },
    { f: 143, x: 0.2750, y: 0.2167, w: 0.4500, h: 0.4833 },
    { f: 147, x: 0.2344, y: 0.1889, w: 0.5344, h: 0.5722 },
    { f: 151, x: 0.2000, y: 0.1667, w: 0.6000, h: 0.6389 },
    { f: 155, x: 0.1781, y: 0.1500, w: 0.6469, h: 0.6889 },
    { f: 159, x: 0.1625, y: 0.1389, w: 0.6781, h: 0.7222 },
  ];

  const sampleScreenRect = (frameIndex0: number) => {
    const padX = 0.0025;
    const padY = 0.003;
    const first = SCREEN_KEYS[0];
    const last = SCREEN_KEYS[SCREEN_KEYS.length - 1];
    let rect = last;

    if (frameIndex0 <= first.f) {
      rect = first;
    } else if (frameIndex0 < last.f) {
      for (let i = 0; i < SCREEN_KEYS.length - 1; i++) {
        const a = SCREEN_KEYS[i];
        const b = SCREEN_KEYS[i + 1];
        if (frameIndex0 >= a.f && frameIndex0 <= b.f) {
          const t = (frameIndex0 - a.f) / (b.f - a.f);
          rect = {
            f: frameIndex0,
            x: a.x + (b.x - a.x) * t,
            y: a.y + (b.y - a.y) * t,
            w: a.w + (b.w - a.w) * t,
            h: a.h + (b.h - a.h) * t,
          };
          break;
        }
      }
    }

    return {
      x: rect.x - padX,
      y: rect.y - padY,
      w: rect.w + padX * 2,
      h: rect.h + padY * 2,
    };
  };

  // Exact analytical overdamped spring roots for k = 200, c = 30, m = 0.5 (omega0 = 20, zeta = 1.5)
  const R1 = -20 * (1.5 - Math.sqrt(1.25));
  const R2 = -20 * (1.5 + Math.sqrt(1.25));
  const R_DIFF = R2 - R1;

  const seq = makeSequence("/films/hero-seq", FRAME_COUNT, 2, 0, 1);

  let targetD = 0;
  let springVal = 0;
  let springVel = 0;
  let rafId: number | null = null;
  let lastNow = performance.now();
  let lastDrawnKey = "";

  const resizeCanvas = () => {
    const cw = canvas.clientWidth || window.innerWidth;
    const ch = canvas.clientHeight || window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const nextW = Math.max(1, Math.round(cw * dpr));
    const nextH = Math.max(1, Math.round(ch * dpr));
    if (canvas.width !== nextW || canvas.height !== nextH) {
      canvas.width = nextW;
      canvas.height = nextH;
      lastDrawnKey = "";
    }
  };

  const drawSingleCover = (img: HTMLImageElement, alpha: number) => {
    const cw = canvas.width;
    const ch = canvas.height;
    const iw = img.naturalWidth;
    const ih = img.naturalHeight;
    if (!cw || !ch || !iw || !ih) return;

    const scale = Math.max(cw / iw, ch / ih);
    const dw = iw * scale;
    const dh = ih * scale;
    const dx = (cw - dw) * 0.5;
    const dy = (ch - dh) * 0.5;

    ctx.globalAlpha = alpha;
    ctx.drawImage(img, dx, dy, dw, dh);
  };

  const getFrameFloat = (progress: number) =>
    Math.min(1, Math.max(0, progress / STAGE_A_END)) * (FRAME_COUNT - 1);

  const drawCanvasFrame = (force = false) => {
    const frameFloat = getFrameFloat(springVal);
    seq.setWant(Math.round(frameFloat));
    // Keep all 160 frames warm in RAM (never pass a scroll progress outside [0, 1])
    seq.update(0.5);

    const pair = seq.getPair(frameFloat);
    if (!pair) return;

    const key = `${pair.imgA.src}|${pair.imgB.src}|${pair.mixVal.toFixed(3)}|${canvas.width}x${canvas.height}`;
    if (!force && key === lastDrawnKey) return;
    lastDrawnKey = key;

    ctx.globalAlpha = 1;
    drawSingleCover(pair.imgA, 1);
    if (pair.mixVal > 0.01 && pair.imgB !== pair.imgA) {
      drawSingleCover(pair.imgB, pair.mixVal);
    }
    ctx.globalAlpha = 1;
  };

  const computeScrollD = (): number => {
    const rect = trackEl.getBoundingClientRect();
    const scrollable = trackEl.offsetHeight - window.innerHeight;
    if (scrollable <= 0) return 0;
    return Math.min(1, Math.max(0, -rect.top / scrollable));
  };

  const updateLaptopPortal = (progress: number) => {
    if (!portalEl) return;

    const frameFloat = getFrameFloat(progress);
    if (frameFloat < 105.5) {
      portalEl.style.opacity = "0";
      portalEl.classList.remove("is-interactive");
      canvas.style.transform = "";
      return;
    }

    const cw = canvas.clientWidth || window.innerWidth;
    const ch = canvas.clientHeight || window.innerHeight;
    let dw: number;
    let dh: number;
    if (cw / ch > SRC_ASPECT) {
      dw = cw;
      dh = cw / SRC_ASPECT;
    } else {
      dh = ch;
      dw = ch * SRC_ASPECT;
    }
    const dx = (cw - dw) * 0.5;
    const dy = (ch - dh) * 0.5;

    const rect = sampleScreenRect(frameFloat);
    const sx0 = dx + rect.x * dw;
    const sy0 = dy + rect.y * dh;
    const sw0 = rect.w * dw;
    const sh0 = rect.h * dh;

    const zRaw = Math.min(1, Math.max(0, (progress - STAGE_A_END) / (STAGE_B_END - STAGE_A_END)));
    const z = zRaw * zRaw * (3 - 2 * zRaw);

    let zoom = 1;
    let curX = sx0;
    let curY = sy0;
    let curW = sw0;
    let curH = sh0;

    if (z > 0.0005) {
      const cx = sx0 + sw0 * 0.5;
      const cy = sy0 + sh0 * 0.5;
      const leftRatio = cx > sx0 ? cx / (cx - sx0) : 1;
      const rightRatio = sx0 + sw0 > cx ? (cw - cx) / (sx0 + sw0 - cx) : 1;
      const topRatio = cy > sy0 ? cy / (cy - sy0) : 1;
      const bottomRatio = sy0 + sh0 > cy ? (ch - cy) / (sy0 + sh0 - cy) : 1;
      const endZoom = Math.max(1, leftRatio, rightRatio, topRatio, bottomRatio) * 1.03;

      zoom = 1 + (endZoom - 1) * z;
      canvas.style.transformOrigin = `${cx.toFixed(1)}px ${cy.toFixed(1)}px`;
      canvas.style.transform = `scale(${zoom.toFixed(4)})`;

      curW = sw0 * zoom;
      curH = sh0 * zoom;
      curX = cx + (sx0 - cx) * zoom;
      curY = cy + (sy0 - cy) * zoom;
    } else {
      canvas.style.transform = "";
    }

    const fadeT = mapRange(frameFloat, 105.5, 111.5, 0, 1);
    const portalOpacity = fadeT * fadeT * (3 - 2 * fadeT);

    portalEl.style.left = `${curX.toFixed(2)}px`;
    portalEl.style.top = `${curY.toFixed(2)}px`;
    portalEl.style.width = `${curW.toFixed(2)}px`;
    portalEl.style.height = `${curH.toFixed(2)}px`;
    portalEl.style.borderRadius = `${Math.max(0, 6 * (1 - z)).toFixed(2)}px`;
    portalEl.style.opacity = portalOpacity.toFixed(4);
    portalEl.classList.toggle("is-interactive", z >= 0.92);

    if (sheenEl) {
      sheenEl.style.opacity = Math.max(0, 1 - z / 0.85).toFixed(4);
    }

    if (pilarEl) {
      pilarEl.style.width = `${cw}px`;
      pilarEl.style.minHeight = `${ch}px`;

      const visL = Math.max(0, curX);
      const visR = Math.min(cw, curX + curW);
      const visT = Math.max(0, curY);
      const visB = Math.min(ch, curY + curH);
      const visW = Math.max(1, visR - visL);
      const visH = Math.max(1, visB - visT);

      const localCx = (visL + visR) * 0.5 - curX;
      const localCy = (visT + visB) * 0.5 - curY;
      const naturalH = Math.max(ch, pilarEl.scrollHeight);
      const baseFitScale = Math.min(1, ch / naturalH);
      const innerScale = Math.min(visW / cw, visH / ch, 1) * baseFitScale;

      pilarEl.style.left = `${localCx.toFixed(1)}px`;
      pilarEl.style.top = `${localCy.toFixed(1)}px`;
      pilarEl.style.transform = `translate(-50%, -50%) scale(${innerScale.toFixed(4)})`;
    }
  };

  const updateTimelineStyles = (progress: number) => {
    const copyOpacity = mapRange(progress, 0.06, 0.22, 1, 0);
    const scrimOpacity = mapRange(progress, 0.08, 0.26, 1, 0);
    const blurPx = mapRange(progress, 0.1, 0.28, 8, 0);
    setTrackVars(scrimOpacity, copyOpacity, blurPx);
    updateLaptopPortal(progress);
  };

  const stepSpring = (now: number) => {
    rafId = null;
    const dt = Math.min(Math.max((now - lastNow) / 1000, 0.001), 0.05);
    lastNow = now;

    targetD = computeScrollD();

    const x0 = springVal - targetD;
    const v0 = springVel;
    const c1 = (R2 * x0 - v0) / R_DIFF;
    const c2 = (v0 - R1 * x0) / R_DIFF;
    const e1 = Math.exp(R1 * dt);
    const e2 = Math.exp(R2 * dt);
    springVal = Math.min(1, Math.max(0, targetD + c1 * e1 + c2 * e2));
    springVel = c1 * R1 * e1 + c2 * R2 * e2;

    updateTimelineStyles(springVal);
    drawCanvasFrame();

    if (Math.abs(targetD - springVal) > 0.0005 || Math.abs(springVel) > 0.001) {
      rafId = requestAnimationFrame(stepSpring);
    } else {
      springVal = targetD;
      springVel = 0;
      updateTimelineStyles(springVal);
      drawCanvasFrame();
    }
  };

  const scheduleStep = () => {
    targetD = computeScrollD();
    if (rafId === null) {
      lastNow = performance.now();
      rafId = requestAnimationFrame(stepSpring);
    }
  };

  window.addEventListener("scroll", scheduleStep, { passive: true });
  window.addEventListener(
    "resize",
    () => {
      resizeCanvas();
      updateTimelineStyles(springVal);
      scheduleStep();
      drawCanvasFrame(true);
    },
    { passive: true }
  );

  // Keep progressive loader pumping until all 160 frames are warm in memory
  const pumpInterval = window.setInterval(() => {
    seq.update(0.5);
    drawCanvasFrame();
    let loaded = 0;
    for (let i = 0; i < FRAME_COUNT; i++) {
      if (seq.getFrame(i) !== null) loaded++;
    }
    if (loaded >= FRAME_COUNT) {
      window.clearInterval(pumpInterval);
    }
  }, 120);

  resizeCanvas();
  targetD = computeScrollD();
  springVal = targetD;
  updateTimelineStyles(springVal);
  seq.update(0.5);
  drawCanvasFrame(true);
}

initMercuryHeroCanvas();

// ─────────────────────────────────────────────────────────────
// MERCURY CONTINUOUS SCROLL-SCRUBBED DARK <-> LIGHT TRANSITION
// Smoothly interpolates --light-t (0..1) across scroll distance
// ─────────────────────────────────────────────────────────────
function initScrollThemeTransition() {
  const heroEl = document.getElementById("hero");
  const trackEl = document.getElementById("hero-pin-track");
  const footerEl = document.getElementById("kontak");
  if (!heroEl) return;

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let rafPending = false;
  let targetT = 0;
  let currentT = 0;

  const computeTarget = () => {
    if (document.body.classList.contains("item-page-open")) {
      targetT = 0;
      return;
    }

    const vh = window.innerHeight || 800;
    const footerTop = footerEl ? footerEl.getBoundingClientRect().top : Infinity;

    let enterT = 0;
    const scrollable = trackEl ? trackEl.offsetHeight - vh : 0;
    if (trackEl && scrollable > 0 && !prefersReduced) {
      const heroD = Math.min(1, Math.max(0, -trackEl.getBoundingClientRect().top / scrollable));
      enterT = Math.min(1, Math.max(0, (heroD - 0.78) / 0.16));
    } else {
      const heroBottom = heroEl.getBoundingClientRect().bottom;
      enterT = Math.min(1, Math.max(0, (vh * 0.85 - heroBottom) / (vh * 0.6)));
    }

    // Smoothly ramp 1 -> 0 as footer enters (between 95% vh and 35% vh)
    const exitRaw = (footerTop - vh * 0.35) / (vh * 0.6);
    const exitT = Math.min(1, Math.max(0, exitRaw));

    const combined = enterT * exitT;
    // Smoothstep for velvety acceleration & deceleration
    targetT = combined * combined * (3 - 2 * combined);
  };

  const tick = () => {
    rafPending = false;
    computeTarget();

    if (prefersReduced) {
      currentT = targetT;
    } else {
      currentT += (targetT - currentT) * 0.14;
    }

    document.documentElement.style.setProperty("--light-t", currentT.toFixed(4));

    if (!prefersReduced && Math.abs(targetT - currentT) > 0.002) {
      rafPending = true;
      requestAnimationFrame(tick);
    }
  };

  const schedule = () => {
    if (!rafPending) {
      rafPending = true;
      requestAnimationFrame(tick);
    }
  };

  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule, { passive: true });
  computeTarget();
  currentT = targetT;
  document.documentElement.style.setProperty("--light-t", currentT.toFixed(4));
}

initScrollThemeTransition();
