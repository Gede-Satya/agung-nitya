<script setup lang="ts">
import { nextTick, onUnmounted, ref, watch } from 'vue';
import {
  AWN_COMPANY_NAME,
  AWN_LOGO_IMAGE,
  AWN_OFFICE_ADDRESS,
  RFQ_CATEGORIES,
  RFQ_CHANNELS,
  type RfqChannel,
} from './data';

const props = defineProps<{
  open: boolean;
  initialCategory?: string;
}>();

const emit = defineEmits<{
  (e: 'close'): void;
}>();

const nameInput = ref<HTMLInputElement | null>(null);
const orgName = ref('');
const selectedCategory = ref(RFQ_CATEGORIES[0]);
const selectedChannel = ref<RfqChannel>('INAPROC');
const notes = ref('');
const statusMessage = ref('');
let statusTimer: number | null = null;

watch(
  () => [props.open, props.initialCategory] as const,
  async ([isOpen, initialCat]) => {
    if (!isOpen) return;
    selectedCategory.value =
      initialCat && RFQ_CATEGORIES.includes(initialCat) ? initialCat : RFQ_CATEGORIES[0];
    statusMessage.value = '';
    await nextTick();
    nameInput.value?.focus();
  },
);

async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall back to execCommand below
  }

  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

function setStatus(msg: string) {
  statusMessage.value = msg;
  if (statusTimer !== null) window.clearTimeout(statusTimer);
  statusTimer = window.setTimeout(() => {
    statusMessage.value = '';
    statusTimer = null;
  }, 3000);
}

async function copySummary() {
  const lines = [
    `Permintaan Penawaran (RFQ) — ${AWN_COMPANY_NAME}`,
    `Nama / Instansi: ${orgName.value.trim() || '-'}`,
    `Kategori Kebutuhan: ${selectedCategory.value}`,
    `Kanal Pengadaan: ${selectedChannel.value}`,
    `Catatan Spesifikasi: ${notes.value.trim() || '-'}`,
    '',
    `Alamat Kantor AWN: ${AWN_OFFICE_ADDRESS}`,
  ];
  const ok = await copyText(lines.join('\n'));
  setStatus(ok ? 'Ringkasan RFQ tersalin' : 'Gagal menyalin otomatis. Silakan salin manual.');
}

async function copyAddress() {
  const ok = await copyText(AWN_OFFICE_ADDRESS);
  setStatus(ok ? 'Alamat kantor tersalin' : 'Gagal menyalin alamat.');
}

onUnmounted(() => {
  if (statusTimer !== null) {
    window.clearTimeout(statusTimer);
    statusTimer = null;
  }
});
</script>

<template>
  <Teleport to="body">
    <div
      v-if="open"
      class="awn-modal awn-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="rfq-modal-title"
      @click.self="emit('close')"
    >
      <div class="awn-modal-panel">
        <div class="awn-modal-head">
          <div class="awn-modal-brand">
            <span class="awn-modal-logo-wrap">
              <img :src="AWN_LOGO_IMAGE" alt="Logo PT. Agung Wijaya Nitya" class="awn-modal-logo" />
            </span>
            <div>
              <h2 id="rfq-modal-title" class="awn-modal-title">Minta Penawaran (RFQ)</h2>
              <p class="awn-modal-sub">
                Susun ringkasan kebutuhan Anda lalu salin untuk proses pengadaan bersama {{ AWN_COMPANY_NAME }}.
              </p>
            </div>
          </div>
          <button
            type="button"
            class="awn-modal-close"
            aria-label="Tutup modal RFQ"
            @click="emit('close')"
          >
            ×
          </button>
        </div>

        <form @submit.prevent="copySummary">
          <div class="awn-modal-field">
            <label for="rfq-org" class="awn-modal-label">Nama / Instansi</label>
            <input
              id="rfq-org"
              ref="nameInput"
              v-model="orgName"
              type="text"
              class="awn-modal-input"
              placeholder="Contoh: Bagian Pengadaan / Nama Perusahaan"
            />
          </div>

          <div class="awn-modal-field">
            <label for="rfq-category" class="awn-modal-label">Kategori Kebutuhan</label>
            <select id="rfq-category" v-model="selectedCategory" class="awn-modal-select">
              <option v-for="cat in RFQ_CATEGORIES" :key="cat" :value="cat">
                {{ cat }}
              </option>
            </select>
          </div>

          <div class="awn-modal-field">
            <span class="awn-modal-label">Kanal Pengadaan</span>
            <div class="awn-modal-channels" role="group" aria-label="Pilih kanal pengadaan">
              <button
                v-for="ch in RFQ_CHANNELS"
                :key="ch"
                type="button"
                class="awn-modal-pill"
                :class="{ 'is-active': selectedChannel === ch }"
                :aria-pressed="selectedChannel === ch"
                @click="selectedChannel = ch"
              >
                {{ ch }}
              </button>
            </div>
          </div>

          <div class="awn-modal-field">
            <label for="rfq-notes" class="awn-modal-label">Catatan Spesifikasi</label>
            <textarea
              id="rfq-notes"
              v-model="notes"
              rows="3"
              class="awn-modal-textarea"
              placeholder="Tuliskan perkiraan kebutuhan perangkat, jumlah, atau lingkup implementasi."
            ></textarea>
          </div>

          <div class="awn-modal-actions">
            <button type="submit" class="awn-modal-primary">
              Salin Ringkasan RFQ
            </button>
            <button type="button" class="awn-modal-secondary" @click="copyAddress">
              Salin Alamat Kantor
            </button>
          </div>

          <div class="awn-modal-status" role="status" aria-live="polite">
            {{ statusMessage }}
          </div>
        </form>

        <div class="awn-modal-office">
          Kantor: {{ AWN_OFFICE_ADDRESS }}
        </div>
      </div>
    </div>
  </Teleport>
</template>
