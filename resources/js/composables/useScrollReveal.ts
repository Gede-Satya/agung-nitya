import { nextTick, onBeforeUnmount, onMounted, type Ref, watch, type WatchSource } from 'vue';

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function useScrollReveal(
  containerRef?: Ref<HTMLElement | null>,
  watchSources?: WatchSource | WatchSource[],
) {
  let observer: IntersectionObserver | null = null;
  let rafIds: number[] = [];

  function ensureObserver(): IntersectionObserver | null {
    if (typeof window === 'undefined' || typeof IntersectionObserver === 'undefined') {
      return null;
    }
    if (!observer) {
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            const target = entry.target as HTMLElement;
            target.classList.add('is-visible');
            observer?.unobserve(target);
          }
        },
        {
          threshold: 0.1,
          rootMargin: '0px 0px -40px 0px',
        },
      );
    }
    return observer;
  }

  function revealElement(el: HTMLElement) {
    const id = window.requestAnimationFrame(() => {
      el.classList.add('is-visible');
    });
    rafIds.push(id);
  }

  function scan() {
    if (typeof window === 'undefined') return;
    const root: ParentNode = containerRef?.value ?? document;
    const items = root.querySelectorAll<HTMLElement>('[data-reveal]:not(.is-visible)');
    if (items.length === 0) return;

    const reduced = prefersReducedMotion();
    const obs = reduced ? null : ensureObserver();
    const viewportThreshold = window.innerHeight * 0.96;

    items.forEach((el) => {
      const delayAttr = el.getAttribute('data-reveal-delay');
      if (delayAttr !== null) {
        const parsed = Number(delayAttr);
        if (Number.isFinite(parsed) && parsed > 0) {
          el.style.setProperty('--reveal-delay', `${Math.min(parsed, 320)}ms`);
        }
      }

      if (reduced || !obs) {
        el.classList.add('is-visible');
        return;
      }

      const rect = el.getBoundingClientRect();
      if (rect.top < viewportThreshold && rect.bottom > 0) {
        revealElement(el);
      } else if (rect.bottom <= 0) {
        el.classList.add('is-visible');
      } else {
        obs.observe(el);
      }
    });
  }

  onMounted(() => {
    nextTick(scan);
  });

  if (watchSources) {
    watch(watchSources, () => {
      nextTick(scan);
    });
  }

  onBeforeUnmount(() => {
    if (observer) {
      observer.disconnect();
      observer = null;
    }
    for (const id of rafIds) {
      window.cancelAnimationFrame(id);
    }
    rafIds = [];
  });

  return {
    rescan: () => nextTick(scan),
  };
}

export function useCountUp(
  containerRef: Ref<HTMLElement | null>,
  watchSource?: WatchSource,
) {
  let observer: IntersectionObserver | null = null;
  let activeFrames = new Set<number>();

  function cancelFrames() {
    activeFrames.forEach((id) => window.cancelAnimationFrame(id));
    activeFrames.clear();
  }

  function formatValue(val: number, decimals: number, suffix: string): string {
    if (decimals > 0) {
      return `${val.toFixed(decimals)}${suffix}`;
    }
    return `${Math.round(val)}${suffix}`;
  }

  function animateElement(el: HTMLElement) {
    if (el.dataset.counted === 'true') return;
    el.dataset.counted = 'true';

    const target = Number(el.dataset.countTo);
    const suffix = el.dataset.countSuffix ?? '';
    if (!Number.isFinite(target)) return;

    const rawDecimals = el.dataset.countTo?.split('.')[1]?.length ?? 0;
    const decimals = Math.min(rawDecimals, 2);

    if (prefersReducedMotion() || target <= 0) {
      el.textContent = formatValue(target, decimals, suffix);
      return;
    }

    const duration = 360;
    const startTime = performance.now();

    const step = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(1, Math.max(0, elapsed / duration));
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = formatValue(target * eased, decimals, suffix);

      if (t < 1) {
        const nextId = window.requestAnimationFrame(step);
        activeFrames.add(nextId);
      } else {
        el.textContent = formatValue(target, decimals, suffix);
      }
    };

    const firstId = window.requestAnimationFrame(step);
    activeFrames.add(firstId);
  }

  function init() {
    if (typeof window === 'undefined') return;
    if (observer) {
      observer.disconnect();
      observer = null;
    }
    cancelFrames();

    const root = containerRef.value;
    if (!root) return;

    const targets = root.querySelectorAll<HTMLElement>('[data-count-to]');
    if (targets.length === 0) return;

    if (prefersReducedMotion() || typeof IntersectionObserver === 'undefined') {
      targets.forEach((el) => {
        el.dataset.counted = 'true';
        const target = Number(el.dataset.countTo);
        const suffix = el.dataset.countSuffix ?? '';
        if (Number.isFinite(target)) {
          const decimals = Math.min(el.dataset.countTo?.split('.')[1]?.length ?? 0, 2);
          el.textContent = formatValue(target, decimals, suffix);
        }
      });
      return;
    }

    observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const el = entry.target as HTMLElement;
          animateElement(el);
          observer?.unobserve(el);
        }
      },
      { threshold: 0.2 },
    );

    targets.forEach((el) => {
      delete el.dataset.counted;
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.96 && rect.bottom > 0) {
        animateElement(el);
      } else {
        observer?.observe(el);
      }
    });
  }

  onMounted(() => {
    nextTick(init);
  });

  if (watchSource) {
    watch(watchSource, () => {
      nextTick(init);
    });
  }

  onBeforeUnmount(() => {
    if (observer) {
      observer.disconnect();
      observer = null;
    }
    cancelFrames();
  });

  return {
    restart: () => nextTick(init),
  };
}
