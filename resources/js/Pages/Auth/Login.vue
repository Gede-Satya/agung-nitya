<script setup lang="ts">
import Checkbox from '@/Components/Checkbox.vue';
import GuestLayout from '@/Layouts/GuestLayout.vue';
import InputError from '@/Components/InputError.vue';
import InputLabel from '@/Components/InputLabel.vue';
import TextInput from '@/Components/TextInput.vue';
import { Head, Link, useForm } from '@inertiajs/vue3';

defineProps<{
  canResetPassword?: boolean;
  status?: string;
}>();

const form = useForm({
  email: '',
  password: '',
  remember: false,
});

const submit = () => {
  form.post(route('login'), {
    onFinish: () => {
      form.reset('password');
    },
  });
};
</script>

<template>
  <GuestLayout>
    <Head title="Masuk Panel CMS" />

    <div class="mb-6">
      <h1 class="text-xl font-semibold tracking-tight text-[#171721]">Masuk ke Panel Admin</h1>
      <p class="mt-1 text-xs text-[#4a4a58]">
        Kelola katalog barang LKPP, artikel informasi, media, pengaturan halaman, dan permintaan masuk.
      </p>
    </div>

    <div v-if="status" class="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800">
      {{ status }}
    </div>

    <form @submit.prevent="submit" class="space-y-4">
      <div>
        <InputLabel for="email" value="Email Administrator" />
        <TextInput
          id="email"
          type="email"
          class="mt-1 block w-full rounded-xl border-slate-300 text-sm focus:border-[#3f52d6] focus:ring-[#3f52d6]"
          v-model="form.email"
          placeholder="nama@perusahaan.co.id"
          required
          autofocus
          autocomplete="username"
        />
        <InputError class="mt-1.5" :message="form.errors.email" />
      </div>

      <div>
        <InputLabel for="password" value="Kata Sandi" />
        <TextInput
          id="password"
          type="password"
          class="mt-1 block w-full rounded-xl border-slate-300 text-sm focus:border-[#3f52d6] focus:ring-[#3f52d6]"
          v-model="form.password"
          required
          autocomplete="current-password"
        />
        <InputError class="mt-1.5" :message="form.errors.password" />
      </div>

      <div class="flex items-center justify-between pt-1">
        <label class="flex items-center">
          <Checkbox name="remember" v-model:checked="form.remember" />
          <span class="ms-2 text-xs text-slate-600">Ingat sesi saya</span>
        </label>

        <Link
          v-if="canResetPassword"
          :href="route('password.request')"
          class="text-xs font-medium text-[#3f52d6] hover:underline"
        >
          Lupa kata sandi?
        </Link>
      </div>

      <button
        type="submit"
        :disabled="form.processing"
        class="mt-2 w-full rounded-xl bg-[#3f52d6] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#3244be] disabled:opacity-50"
      >
        {{ form.processing ? 'Memverifikasi...' : 'Masuk Panel CMS' }}
      </button>
    </form>
  </GuestLayout>
</template>
