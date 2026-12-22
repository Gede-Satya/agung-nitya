<script setup lang="ts">
import { ref } from 'vue';
import SvgArtworks from './SvgArtworks.vue';
import { AWN_BAND_IMAGE, AWN_OFFICE_ADDRESS } from './data';

const props = defineProps<{
  reducedMotion: boolean;
}>();

defineEmits<{
  (e: 'openRfq'): void;
}>();

const bandEl = ref<HTMLElement | null>(null);
const parallaxY = ref(0);
const washOpacity = ref(0);
const bandImgFailed = ref(false);

function clamp(v: number, min = 0, max = 1): number {
  return Math.max(min, Math.min(max, v));
}

function tick() {
  const el = bandEl.value;
  if (!el) return;

  const rect = el.getBoundingClientRect();
  const vh = window.innerHeight;
  if (rect.bottom < -100 || rect.top > vh + 100) return;

  parallaxY.value = props.reducedMotion ? 0 : rect.top * 0.05;
  const reveal = clamp((vh - rect.top) / (vh * 0.75));
  washOpacity.value = 0.55 * (1 - reveal);
}

defineExpose({ tick });
</script>

<template>
  <div class="awn-strip" aria-hidden="true"></div>
  <section id="band" ref="bandEl" class="awn-band">
    <div
      class="img"
      :style="{ transform: `translate3d(0, ${parallaxY.toFixed(2)}px, 0)` }"
      aria-hidden="true"
    >
      <img
        v-if="!bandImgFailed"
        :src="AWN_BAND_IMAGE"
        alt=""
        class="band-photo"
        loading="lazy"
        decoding="async"
        @error="bandImgFailed = true"
      />
      <SvgArtworks v-else variant="horizon" />
    </div>

    <div class="shade" aria-hidden="true"></div>
    <div class="wash" :style="{ opacity: washOpacity.toFixed(3) }" aria-hidden="true"></div>

    <h2 class="band-headline">
      <span>Badung, Bali</span>
      <span>Mitra IT &amp; Pengadaan</span>
    </h2>

    <div class="band-info">
      <p class="band-addr">{{ AWN_OFFICE_ADDRESS }}</p>
      <p class="band-ch">INAPROC · PaDi UMKM · LPSE</p>
      <button type="button" class="band-cta" @click="$emit('openRfq')">
        Minta Penawaran
      </button>
    </div>
  </section>
</template>
