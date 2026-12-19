<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue';

const props = defineProps<{
  label: string;
  modelValue: string;
  fileValue: File | null;
  placeholder?: string;
  error?: string;
}>();

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void;
  (e: 'update:fileValue', file: File | null): void;
}>();

const fileInputRef = ref<HTMLInputElement | null>(null);
const localPreviewUrl = ref<string | null>(null);

const activePreview = computed(() => localPreviewUrl.value || props.modelValue || '');

function onFileChange(event: Event) {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0] ?? null;

  if (localPreviewUrl.value) {
    URL.revokeObjectURL(localPreviewUrl.value);
    localPreviewUrl.value = null;
  }

  if (file) {
    localPreviewUrl.value = URL.createObjectURL(file);
  }

  emit('update:fileValue', file);
}

function clearFile() {
  if (localPreviewUrl.value) {
    URL.revokeObjectURL(localPreviewUrl.value);
    localPreviewUrl.value = null;
  }
  if (fileInputRef.value) {
    fileInputRef.value.value = '';
  }
  emit('update:fileValue', null);
}

onBeforeUnmount(() => {
  if (localPreviewUrl.value) {
    URL.revokeObjectURL(localPreviewUrl.value);
  }
});
</script>

<template>
  <div class="space-y-2">
    <label class="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
      {{ label }}
    </label>

    <div class="flex flex-col sm:flex-row gap-3 items-start">
      <div
        v-if="activePreview"
        class="w-20 h-20 rounded-xl border border-slate-200 bg-slate-50 overflow-hidden shrink-0 flex items-center justify-center p-1"
      >
        <img :src="activePreview" alt="Pratinjau" class="w-full h-full object-contain" />
      </div>

      <div class="flex-1 w-full space-y-2">
        <input
          :value="modelValue"
          @input="emit('update:modelValue', ($event.target as HTMLInputElement).value)"
          type="text"
          :placeholder="placeholder || '/products/nama-file.png atau unggah dari komputer'"
          class="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-[#3f52d6] focus:ring-1 focus:ring-[#3f52d6]"
        />

        <div class="flex flex-wrap items-center gap-2">
          <label class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 cursor-pointer">
            <span>Pilih Gambar dari Komputer</span>
            <input
              ref="fileInputRef"
              type="file"
              accept="image/*"
              class="sr-only"
              @change="onFileChange"
            />
          </label>

          <span v-if="fileValue" class="text-xs text-slate-600">
            {{ fileValue.name }} ({{ Math.round(fileValue.size / 1024) }} KB)
          </span>

          <button
            v-if="fileValue"
            @click="clearFile"
            type="button"
            class="text-xs font-medium text-rose-600 hover:underline"
          >
            Hapus file dipilih
          </button>
        </div>
      </div>
    </div>

    <p v-if="error" class="text-xs text-rose-600 font-medium">{{ error }}</p>
  </div>
</template>
