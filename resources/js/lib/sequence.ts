export interface FrameEntry {
  src: CanvasImageSource;
  index: number;
}

export interface Sequence {
  base: string;
  count: number;
  from: number;
  to: number;
  readyAt: number;
  readonly isReady: boolean;
  setWant: (index: number) => void;
  getFrame: (index: number) => FrameEntry | null;
  nearest: (index: number) => FrameEntry | null;
  update: (currentProgress: number) => void;
  dispose: () => void;
}

const MAX_FETCH_CONCURRENT = 8;
const MAX_DECODE_CONCURRENT = 4;

type FetchState = 'idle' | 'fetching' | 'loaded' | 'error';
type DecodeState = 'idle' | 'decoding' | 'decoded' | 'error';

function buildPreloadOrder(count: number): number[] {
  const seen = new Uint8Array(count);
  const order: number[] = [];

  const push = (idx: number) => {
    if (idx < 0 || idx >= count || seen[idx]) return;
    seen[idx] = 1;
    order.push(idx);
  };

  push(0);
  push(count - 1);

  for (let i = 16; i < count; i += 16) {
    push(i);
  }

  const headEnd = Math.min(24, count - 1);
  for (let i = 1; i <= headEnd; i++) {
    push(i);
  }

  for (const stride of [32, 16, 8, 4, 2, 1]) {
    for (let i = 0; i < count; i += stride) {
      push(i);
    }
  }

  return order;
}

function isBitmap(src: CanvasImageSource): src is ImageBitmap {
  return typeof ImageBitmap !== 'undefined' && src instanceof ImageBitmap;
}

function hasUsableSource(src: CanvasImageSource | null): src is CanvasImageSource {
  if (!src) return false;
  if (src instanceof HTMLImageElement) {
    return src.naturalWidth > 0;
  }
  return true;
}

export function makeSequence(
  base: string,
  count: number,
  readyAt = 2,
  from = 0,
  to = 1,
  onFrameReady?: (index: number) => void
): Sequence {
  const isMobile =
    typeof window !== 'undefined' && window.matchMedia('(max-width: 820px)').matches;
  const folder = isMobile ? `${base}/768` : base;

  const DECODE_AHEAD = isMobile ? 20 : 36;
  const DECODE_BEHIND = isMobile ? 10 : 16;
  const CLOSE_RADIUS = isMobile ? 36 : 56;
  const FETCH_PRIORITY_RADIUS = isMobile ? 20 : 32;

  const blobs: (Blob | null)[] = new Array(count).fill(null);
  const fetchState: FetchState[] = new Array(count).fill('idle');
  const fetchRetries: number[] = new Array(count).fill(0);

  const bitmaps: (CanvasImageSource | null)[] = new Array(count).fill(null);
  const decodeState: DecodeState[] = new Array(count).fill('idle');
  const objectUrls: (string | null)[] = new Array(count).fill(null);
  const controllers: (AbortController | null)[] = new Array(count).fill(null);

  const preloadOrder = buildPreloadOrder(count);

  let activeFetches = 0;
  let activeDecodes = 0;
  let decodedCount = 0;
  let isReady = false;
  let want = 0;
  let disposed = false;

  const supportsBitmap = typeof createImageBitmap === 'function';

  function pad(n: number): string {
    return (n + 1).toString().padStart(3, '0');
  }

  function isPinned(i: number): boolean {
    return i === 0 || i === count - 1;
  }

  function isInDecodeWindow(i: number): boolean {
    if (isPinned(i)) return true;
    return i >= want - DECODE_BEHIND && i <= want + DECODE_AHEAD;
  }

  function closeFrameBitmap(i: number) {
    const src = bitmaps[i];
    if (src) {
      if (isBitmap(src)) {
        src.close();
      }
      bitmaps[i] = null;
    }
    const url = objectUrls[i];
    if (url) {
      URL.revokeObjectURL(url);
      objectUrls[i] = null;
    }
    if (decodeState[i] === 'decoded' || decodeState[i] === 'error') {
      decodeState[i] = 'idle';
    }
  }

  function pruneDistantBitmaps() {
    for (let i = 0; i < count; i++) {
      if (isPinned(i)) continue;
      if (Math.abs(i - want) > CLOSE_RADIUS && bitmaps[i] !== null) {
        closeFrameBitmap(i);
      }
    }
  }

  function finishDecode(i: number, src: CanvasImageSource | null) {
    activeDecodes = Math.max(0, activeDecodes - 1);

    if (disposed) {
      if (src && isBitmap(src)) {
        src.close();
      }
      return;
    }

    if (src) {
      if (!isInDecodeWindow(i) && Math.abs(i - want) > CLOSE_RADIUS) {
        if (isBitmap(src)) {
          src.close();
        }
        decodeState[i] = 'idle';
      } else {
        bitmaps[i] = src;
        decodeState[i] = 'decoded';
        decodedCount++;
        if (!isReady && decodedCount >= readyAt) {
          isReady = true;
        }
        onFrameReady?.(i);
      }
    } else {
      decodeState[i] = 'error';
    }

    pumpDecodeQueue();
  }

  function decodeWithFallbackImg(i: number, blob: Blob) {
    const url = URL.createObjectURL(blob);
    objectUrls[i] = url;
    const img = new Image();
    img.decoding = 'async';

    img.onload = () => {
      if ('decode' in img) {
        img
          .decode()
          .then(() => finishDecode(i, img))
          .catch(() => finishDecode(i, img));
      } else {
        finishDecode(i, img);
      }
    };

    img.onerror = () => {
      const revoked = objectUrls[i];
      if (revoked) {
        URL.revokeObjectURL(revoked);
        objectUrls[i] = null;
      }
      finishDecode(i, null);
    };

    img.src = url;
  }

  function startDecode(i: number) {
    if (disposed || decodeState[i] !== 'idle') return;
    const blob = blobs[i];
    if (!blob) return;

    decodeState[i] = 'decoding';
    activeDecodes++;

    if (supportsBitmap) {
      createImageBitmap(blob)
        .then((bmp) => finishDecode(i, bmp))
        .catch(() => decodeWithFallbackImg(i, blob));
    } else {
      decodeWithFallbackImg(i, blob);
    }
  }

  function pickNextDecodeIndex(): number {
    for (const pinned of [0, count - 1]) {
      if (blobs[pinned] && decodeState[pinned] === 'idle') {
        return pinned;
      }
    }

    const maxSpan = Math.max(DECODE_AHEAD, DECODE_BEHIND);
    for (let d = 0; d <= maxSpan; d++) {
      const right = want + d;
      if (
        right < count &&
        d <= DECODE_AHEAD &&
        blobs[right] &&
        decodeState[right] === 'idle'
      ) {
        return right;
      }
      if (d > 0 && d <= DECODE_BEHIND) {
        const left = want - d;
        if (left >= 0 && blobs[left] && decodeState[left] === 'idle') {
          return left;
        }
      }
    }

    return -1;
  }

  function pumpDecodeQueue() {
    if (disposed) return;
    while (activeDecodes < MAX_DECODE_CONCURRENT) {
      const idx = pickNextDecodeIndex();
      if (idx === -1) break;
      startDecode(idx);
    }
  }

  function startFetch(i: number) {
    if (disposed || fetchState[i] !== 'idle') return;

    fetchState[i] = 'fetching';
    activeFetches++;

    const controller = new AbortController();
    controllers[i] = controller;
    const url = `${folder}/f_${pad(i)}.webp?r=veo24`;

    fetch(url, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        return res.blob();
      })
      .then((blob) => {
        controllers[i] = null;
        activeFetches = Math.max(0, activeFetches - 1);
        if (disposed) return;

        blobs[i] = blob;
        fetchState[i] = 'loaded';

        if (isInDecodeWindow(i)) {
          pumpDecodeQueue();
        }
        pumpFetchQueue();
      })
      .catch((err) => {
        controllers[i] = null;
        activeFetches = Math.max(0, activeFetches - 1);
        if (disposed || (err && err.name === 'AbortError')) return;

        fetchRetries[i]++;
        fetchState[i] = fetchRetries[i] <= 2 ? 'idle' : 'error';
        pumpFetchQueue();
      });
  }

  function pickNextFetchIndex(): number {
    for (const pinned of [0, count - 1]) {
      if (fetchState[pinned] === 'idle') return pinned;
    }

    for (let d = 0; d <= FETCH_PRIORITY_RADIUS; d++) {
      const right = want + d;
      if (right < count && fetchState[right] === 'idle') return right;
      if (d > 0 && d <= DECODE_BEHIND) {
        const left = want - d;
        if (left >= 0 && fetchState[left] === 'idle') return left;
      }
    }

    for (let k = 0; k < preloadOrder.length; k++) {
      const idx = preloadOrder[k];
      if (fetchState[idx] === 'idle') return idx;
    }

    return -1;
  }

  function pumpFetchQueue() {
    if (disposed) return;
    while (activeFetches < MAX_FETCH_CONCURRENT) {
      const idx = pickNextFetchIndex();
      if (idx === -1) break;
      startFetch(idx);
    }
  }

  function nearest(i: number): FrameEntry | null {
    if (disposed) return null;
    const clamped = Math.max(0, Math.min(count - 1, Math.round(i)));
    const exact = bitmaps[clamped];
    if (hasUsableSource(exact)) {
      return { src: exact, index: clamped };
    }

    for (let d = 1; d < count; d++) {
      const r = clamped + d;
      if (r < count) {
        const right = bitmaps[r];
        if (hasUsableSource(right)) {
          return { src: right, index: r };
        }
      }
      const l = clamped - d;
      if (l >= 0) {
        const left = bitmaps[l];
        if (hasUsableSource(left)) {
          return { src: left, index: l };
        }
      }
    }
    return null;
  }

  function update(currentProgress: number) {
    if (disposed) return;
    const lead = 0.1;
    if (currentProgress < from - lead || currentProgress > to + lead) return;
    pumpFetchQueue();
    pumpDecodeQueue();
  }

  function setWant(index: number) {
    if (disposed) return;
    const nextWant = Math.max(0, Math.min(count - 1, Math.round(index)));
    if (nextWant !== want) {
      want = nextWant;
      pruneDistantBitmaps();
    }
    pumpFetchQueue();
    pumpDecodeQueue();
  }

  function dispose() {
    if (disposed) return;
    disposed = true;

    for (let i = 0; i < count; i++) {
      controllers[i]?.abort();
      controllers[i] = null;
      closeFrameBitmap(i);
      blobs[i] = null;
      fetchState[i] = 'idle';
      decodeState[i] = 'idle';
    }
  }

  pumpFetchQueue();

  return {
    base,
    count,
    from,
    to,
    readyAt,
    get isReady() {
      return !disposed && (isReady || hasUsableSource(bitmaps[0]));
    },
    setWant,
    getFrame: (i: number) => {
      if (disposed) return null;
      const clamped = Math.max(0, Math.min(count - 1, Math.round(i)));
      const bmp = bitmaps[clamped];
      return hasUsableSource(bmp) ? { src: bmp, index: clamped } : null;
    },
    nearest,
    update,
    dispose,
  };
}
