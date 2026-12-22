<script setup lang="ts">
import { nextTick, onMounted, onUnmounted, reactive, ref } from 'vue';
import SvgArtworks from './SvgArtworks.vue';
import { STAGES } from './data';

const props = defineProps<{
  reducedMotion: boolean;
}>();

interface WipeLayer {
  uid: number;
  stageIdx: number;
  active: boolean;
}

const processEl = ref<HTMLElement | null>(null);
const introEl = ref<HTMLElement | null>(null);
const stageEls = ref<HTMLElement[]>([]);

const introIn = ref(false);
const stageIn = ref<boolean[]>(STAGES.map(() => false));

const activeStage = ref(0);
const layers = ref<WipeLayer[]>([{ uid: 0, stageIdx: 0, active: true }]);
const failedImages = reactive<Record<number, boolean>>({});

let layerUid = 1;
let observer: IntersectionObserver | null = null;
let cleanupTimers: number[] = [];
let pendingRafs: number[] = [];

function setStageRef(el: unknown, index: number) {
  if (el instanceof HTMLElement) {
    stageEls.value[index] = el;
  }
}

async function activateStage(idx: number) {
  if (idx === activeStage.value) return;
  activeStage.value = idx;

  const uid = layerUid++;
  if (props.reducedMotion) {
    layers.value = [{ uid, stageIdx: idx, active: true }];
    return;
  }

  layers.value = [...layers.value, { uid, stageIdx: idx, active: false }];
  await nextTick();

  const raf1 = requestAnimationFrame(() => {
    const raf2 = requestAnimationFrame(() => {
      layers.value = layers.value.map((layer) =>
        layer.uid === uid ? { ...layer, active: true } : layer,
      );
    });
    pendingRafs.push(raf2);
  });
  pendingRafs.push(raf1);

  const t = window.setTimeout(() => {
    layers.value = layers.value.filter((layer) => layer.uid >= uid);
  }, 660);
  cleanupTimers.push(t);
}

function tick() {
  const el = processEl.value;
  if (!el) return;

  const rect = el.getBoundingClientRect();
  const vh = window.innerHeight;
  if (rect.bottom < -50 || rect.top > vh + 50) return;

  const vw = window.innerWidth;
  const isMobile = vw <= 820 || vh > vw;
  const targetLine = isMobile ? vh * 0.7 : vh * 0.5;

  let bestIdx = activeStage.value;
  let bestDist = Number.POSITIVE_INFINITY;

  stageEls.value.forEach((stageEl, idx) => {
    if (!stageEl) return;
    const sr = stageEl.getBoundingClientRect();
    const center = sr.top + sr.height * 0.5;
    const dist = Math.abs(center - targetLine);
    if (dist < bestDist) {
      bestDist = dist;
      bestIdx = idx;
    }
  });

  if (bestIdx !== activeStage.value) {
    void activateStage(bestIdx);
  }
}

onMounted(() => {
  if (typeof IntersectionObserver === 'undefined') {
    introIn.value = true;
    stageIn.value = STAGES.map(() => true);
    return;
  }

  observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        if (entry.target === introEl.value) {
          introIn.value = true;
          observer?.unobserve(entry.target);
          return;
        }
        const idx = stageEls.value.indexOf(entry.target as HTMLElement);
        if (idx >= 0) {
          stageIn.value[idx] = true;
          observer?.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.25 },
  );

  if (introEl.value) observer.observe(introEl.value);
  stageEls.value.forEach((el) => {
    if (el) observer?.observe(el);
  });
});

onUnmounted(() => {
  observer?.disconnect();
  observer = null;
  cleanupTimers.forEach((id) => window.clearTimeout(id));
  cleanupTimers = [];
  pendingRafs.forEach((id) => cancelAnimationFrame(id));
  pendingRafs = [];
});

defineExpose({ tick });
</script>

<template>
  <section id="process" ref="processEl" class="awn-process">
    <div ref="introEl" class="intro" :class="{ 'is-in': introIn }">
      <h2 class="rv">
        <span class="ln"><span>Dari kebutuhan teknis,</span></span>
        <span class="ln dim">
          <span>satu tahap <span :style="{ color: 'var(--acc)' }">terukur.</span></span>
        </span>
      </h2>
      <p>
        Seluruh tahapan mulai dari pemetaan kebutuhan, pemenuhan dokumen pengadaan, implementasi, hingga dukungan purnajual dikelola terkoordinasi oleh tim kami.
      </p>
    </div>

    <div class="proc">
      <div class="stages-col">
        <div
          v-for="(stage, idx) in STAGES"
          :key="stage.badge"
          :ref="(el) => setStageRef(el, idx)"
          class="stage"
          :class="{ 'is-in': stageIn[idx] }"
        >
          <div class="stage-meta">
            <span class="stage-badge">{{ stage.badge }}</span>
            <span class="stage-label">{{ stage.label }}</span>
          </div>
          <h3>
            <span class="ln"><span>{{ stage.headingLines[0] }}</span></span>
            <span class="ln"><span>{{ stage.headingLines[1] }}</span></span>
          </h3>
          <p>{{ stage.description }}</p>
          <ul class="stage-list">
            <li v-for="item in stage.items" :key="item">{{ item }}</li>
          </ul>
        </div>
      </div>

      <div class="pcol">
        <div class="pcard">
          <div
            v-for="layer in layers"
            :key="layer.uid"
            class="wipe-layer"
            :class="{ active: layer.active }"
          >
            <img
              v-if="!failedImages[layer.stageIdx]"
              :src="STAGES[layer.stageIdx].imageSrc"
              :alt="STAGES[layer.stageIdx].imageAlt"
              class="wipe-photo"
              loading="eager"
              decoding="async"
              @error="failedImages[layer.stageIdx] = true"
            />
            <div v-if="!failedImages[layer.stageIdx]" class="wipe-photo-vignette" aria-hidden="true"></div>
            <SvgArtworks v-else :variant="STAGES[layer.stageIdx].artworkKey" />
            <div class="pchip">
              <span>{{ STAGES[layer.stageIdx].captionTop }}</span>
              <span class="sub">{{ STAGES[layer.stageIdx].captionBottom }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
