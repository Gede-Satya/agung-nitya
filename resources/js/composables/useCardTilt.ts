import { prefersReducedMotion } from '@/composables/useScrollReveal';

function canUseFineTilt(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return (
    window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
    !prefersReducedMotion()
  );
}

export function createTiltHandlers(maxDeg = 4) {
  function onPointerMove(e: PointerEvent) {
    if (!canUseFineTilt()) return;
    const el = e.currentTarget as HTMLElement | null;
    if (!el) return;

    const rect = el.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const nx = Math.min(0.5, Math.max(-0.5, (e.clientX - rect.left) / rect.width - 0.5));
    const ny = Math.min(0.5, Math.max(-0.5, (e.clientY - rect.top) / rect.height - 0.5));

    el.style.setProperty('--tilt-rx', `${(-ny * maxDeg * 2).toFixed(2)}deg`);
    el.style.setProperty('--tilt-ry', `${(nx * maxDeg * 2).toFixed(2)}deg`);
    el.style.setProperty('--tilt-gx', `${((nx + 0.5) * 100).toFixed(1)}%`);
    el.style.setProperty('--tilt-gy', `${((ny + 0.5) * 100).toFixed(1)}%`);
    el.style.setProperty('--tilt-active', '1');
  }

  function onPointerLeave(e: PointerEvent) {
    const el = e.currentTarget as HTMLElement | null;
    if (!el) return;
    el.style.setProperty('--tilt-rx', '0deg');
    el.style.setProperty('--tilt-ry', '0deg');
    el.style.setProperty('--tilt-active', '0');
  }

  return {
    onPointerMove,
    onPointerLeave,
  };
}

