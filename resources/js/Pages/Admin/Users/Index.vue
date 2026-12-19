<script setup lang="ts">
import { ref } from 'vue';
import { Head, Link, router, usePage } from '@inertiajs/vue3';
import AdminLayout from '@/Layouts/AdminLayout.vue';

interface UserItem {
  id: number;
  name: string;
  email: string;
  role: 'super_admin' | 'admin' | 'editor';
  is_active: boolean;
  created_at: string;
}

interface PaginatedData<T> {
  data: T[];
  current_page: number;
  last_page: number;
  next_page_url: string | null;
  prev_page_url: string | null;
  total: number;
}

const props = defineProps<{
  users: PaginatedData<UserItem>;
  filters: {
    q?: string;
    role?: string | null;
  };
}>();

const page = usePage();
const currentUserId = (page.props.auth.user as any)?.id;

const search = ref(props.filters?.q || '');
const roleFilter = ref(props.filters?.role || '');

function applyFilters() {
  router.get(
    route('admin.users.index'),
    {
      q: search.value.trim() || undefined,
      role: roleFilter.value || undefined,
    },
    { preserveState: true, replace: true }
  );
}

function resetFilters() {
  search.value = '';
  roleFilter.value = '';
  applyFilters();
}

function deleteUser(user: UserItem) {
  if (user.id === currentUserId) return;
  if (confirm(`Hapus akun admin "${user.name}" (${user.email})?`)) {
    router.delete(route('admin.users.destroy', user.id), { preserveScroll: true });
  }
}

function roleLabel(role: string) {
  if (role === 'super_admin') return 'Super Admin';
  if (role === 'editor') return 'Editor';
  return 'Admin';
}
</script>

<template>
  <AdminLayout>
    <Head title="Kelola Pengguna Admin CMS" />

    <template #header>
      Pengguna &amp; Hak Akses CMS
    </template>

    <div class="space-y-6 max-w-7xl mx-auto">
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 class="text-xl font-semibold text-[#171721]">Daftar Pengguna Panel Admin</h2>
          <p class="text-xs text-[#4a4a58] mt-0.5">
            Tambah atau nonaktifkan akun administrator dan editor yang berhak mengakses panel CMS.
          </p>
        </div>

        <Link
          :href="route('admin.users.create')"
          class="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#3f52d6] hover:bg-[#3244be] text-white text-xs font-semibold transition-colors"
        >
          + Tambah Pengguna
        </Link>
      </div>

      <!-- Filter -->
      <form
        @submit.prevent="applyFilters"
        class="bg-white p-4 rounded-xl border border-slate-200 flex flex-wrap items-center justify-between gap-3"
      >
        <div class="flex flex-wrap items-center gap-3 flex-1">
          <input
            v-model="search"
            type="text"
            placeholder="Cari nama atau email..."
            class="w-full sm:w-64 rounded-xl border-slate-300 text-xs py-2 focus:border-[#3f52d6] focus:ring-[#3f52d6]"
          />
          <select
            v-model="roleFilter"
            @change="applyFilters"
            class="rounded-xl border-slate-300 text-xs py-2 focus:border-[#3f52d6] focus:ring-[#3f52d6]"
          >
            <option value="">Semua Peran</option>
            <option value="super_admin">Super Admin</option>
            <option value="admin">Admin</option>
            <option value="editor">Editor</option>
          </select>
          <button
            type="submit"
            class="px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800"
          >
            Cari
          </button>
          <button
            v-if="filters.q || filters.role"
            @click="resetFilters"
            type="button"
            class="text-xs font-medium text-slate-600 hover:underline"
          >
            Reset
          </button>
        </div>
        <div class="text-xs text-slate-500">
          Total: <strong class="text-[#171721]">{{ users.total }}</strong> akun
        </div>
      </form>

      <!-- Users Table -->
      <div class="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full text-left text-sm text-slate-700">
            <thead class="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider border-b border-slate-200">
              <tr>
                <th scope="col" class="px-5 py-3.5">Nama</th>
                <th scope="col" class="px-5 py-3.5">Email</th>
                <th scope="col" class="px-5 py-3.5 text-center">Peran</th>
                <th scope="col" class="px-5 py-3.5 text-center">Status</th>
                <th scope="col" class="px-5 py-3.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              <tr v-if="users.data.length === 0">
                <td colspan="5" class="p-8 text-center text-xs text-slate-500">
                  Tidak ada pengguna yang cocok dengan filter ini.
                </td>
              </tr>
              <tr v-for="user in users.data" :key="user.id" class="hover:bg-slate-50/80 transition-colors">
                <td class="px-5 py-4 font-semibold text-[#171721]">
                  {{ user.name }}
                  <span v-if="user.id === currentUserId" class="ml-2 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-blue-50 text-[#3f52d6]">
                    Anda
                  </span>
                </td>
                <td class="px-5 py-4 text-xs text-slate-600">{{ user.email }}</td>
                <td class="px-5 py-4 text-center">
                  <span
                    :class="[
                      'inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold',
                      user.role === 'super_admin' ? 'bg-[#171721] text-white' : user.role === 'admin' ? 'bg-blue-50 text-[#3f52d6]' : 'bg-slate-100 text-slate-700'
                    ]"
                  >
                    {{ roleLabel(user.role) }}
                  </span>
                </td>
                <td class="px-5 py-4 text-center">
                  <span
                    :class="[
                      'inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold',
                      user.is_active ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-700'
                    ]"
                  >
                    {{ user.is_active ? 'Aktif' : 'Nonaktif' }}
                  </span>
                </td>
                <td class="px-5 py-4 text-right whitespace-nowrap space-x-2">
                  <Link
                    :href="route('admin.users.edit', user.id)"
                    class="inline-flex items-center px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-[#3f52d6] hover:text-white text-xs font-semibold text-slate-700 transition-colors"
                  >
                    Edit
                  </Link>
                  <button
                    v-if="user.id !== currentUserId"
                    @click="deleteUser(user)"
                    type="button"
                    class="inline-flex items-center px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-rose-600 hover:text-white text-xs font-semibold text-rose-600 transition-colors"
                  >
                    Hapus
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </AdminLayout>
</template>
