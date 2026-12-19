<script setup lang="ts">
import { Head, Link, useForm } from '@inertiajs/vue3';
import AdminLayout from '@/Layouts/AdminLayout.vue';

interface UserData {
  id: number;
  name: string;
  email: string;
  role: 'super_admin' | 'admin' | 'editor';
  is_active: boolean;
}

const props = defineProps<{
  targetUser: UserData;
}>();

const form = useForm({
  name: props.targetUser.name,
  email: props.targetUser.email,
  role: props.targetUser.role,
  is_active: props.targetUser.is_active,
  password: '',
  password_confirmation: '',
});

function submit() {
  form.put(route('admin.users.update', props.targetUser.id));
}
</script>

<template>
  <AdminLayout>
    <Head :title="`Edit Pengguna - ${targetUser.name}`" />

    <template #header>
      Edit Pengguna: {{ targetUser.name }}
    </template>

    <div class="max-w-2xl mx-auto space-y-6">
      <div>
        <Link
          :href="route('admin.users.index')"
          class="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#171721]"
        >
          &larr; Kembali ke Daftar Pengguna
        </Link>
      </div>

      <div class="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8">
        <form @submit.prevent="submit" class="space-y-5">
          <div>
            <label class="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Nama Lengkap *</label>
            <input v-model="form.name" type="text" required class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#3f52d6] focus:ring-1 focus:ring-[#3f52d6]" />
            <p v-if="form.errors.name" class="text-xs text-rose-600 mt-1">{{ form.errors.name }}</p>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label class="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Email *</label>
              <input v-model="form.email" type="email" required class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#3f52d6] focus:ring-1 focus:ring-[#3f52d6]" />
              <p v-if="form.errors.email" class="text-xs text-rose-600 mt-1">{{ form.errors.email }}</p>
            </div>

            <div>
              <label class="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Peran *</label>
              <select v-model="form.role" class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#3f52d6] focus:ring-1 focus:ring-[#3f52d6]">
                <option value="super_admin">Super Admin</option>
                <option value="admin">Admin</option>
                <option value="editor">Editor</option>
              </select>
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-2 border-t border-slate-100">
            <div>
              <label class="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Kata Sandi Baru (Opsional)</label>
              <input v-model="form.password" type="password" placeholder="Kosongkan jika tetap" class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#3f52d6] focus:ring-1 focus:ring-[#3f52d6]" />
              <p v-if="form.errors.password" class="text-xs text-rose-600 mt-1">{{ form.errors.password }}</p>
            </div>

            <div>
              <label class="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Konfirmasi Sandi Baru</label>
              <input v-model="form.password_confirmation" type="password" class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#3f52d6] focus:ring-1 focus:ring-[#3f52d6]" />
            </div>
          </div>

          <div class="flex items-center gap-3">
            <input v-model="form.is_active" id="user_active_edit" type="checkbox" class="w-4 h-4 rounded text-[#3f52d6] focus:ring-[#3f52d6] border-slate-300" />
            <label for="user_active_edit" class="text-sm font-medium text-slate-700 select-none">
              Akun aktif dan diizinkan masuk panel CMS
            </label>
          </div>

          <div class="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
            <Link :href="route('admin.users.index')" class="px-5 py-2.5 rounded-xl border border-slate-300 text-sm font-medium text-slate-700 hover:bg-slate-50">
              Batal
            </Link>
            <button type="submit" :disabled="form.processing" class="px-6 py-2.5 rounded-xl bg-[#3f52d6] hover:bg-[#3244be] text-white text-sm font-semibold transition-colors disabled:opacity-50">
              Simpan Perubahan
            </button>
          </div>
        </form>
      </div>
    </div>
  </AdminLayout>
</template>
