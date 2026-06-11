<script setup lang="ts">
definePageMeta({ layout: false, middleware: 'admin' });

const auth = useAuthStore();
const email = ref('chad@chadnicely.com');
const password = ref('');
const error = ref('');
const loading = ref(false);

async function submit() {
  error.value = '';
  loading.value = true;
  try {
    await auth.login(email.value, password.value);
    navigateTo('/admin');
  } catch (e: any) {
    error.value = e?.data?.message || 'Invalid credentials';
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <div class="flex min-h-screen items-center justify-center bg-ink-950 px-4">
    <div class="w-full max-w-sm rounded-2xl border border-white/10 bg-ink-900 p-8">
      <div class="mb-6 flex items-center gap-2.5">
        <span class="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600 text-white">
          <Icon name="diamond" :size="20" />
        </span>
        <div>
          <p class="font-bold text-white">Skills Repository</p>
          <p class="text-xs text-slate-500">Admin sign in</p>
        </div>
      </div>

      <form class="space-y-4" @submit.prevent="submit">
        <div>
          <label class="mb-1 block text-xs font-medium text-slate-400">Email</label>
          <input
            v-model="email"
            type="email"
            autocomplete="username"
            class="w-full rounded-lg border border-white/10 bg-ink-850 px-3 py-2 text-sm text-slate-200 outline-none focus:border-brand-600/50"
          />
        </div>
        <div>
          <label class="mb-1 block text-xs font-medium text-slate-400">Password</label>
          <input
            v-model="password"
            type="password"
            autocomplete="current-password"
            class="w-full rounded-lg border border-white/10 bg-ink-850 px-3 py-2 text-sm text-slate-200 outline-none focus:border-brand-600/50"
          />
        </div>

        <p v-if="error" class="text-sm text-red-400">{{ error }}</p>

        <button
          type="submit"
          :disabled="loading"
          class="w-full rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-500 disabled:opacity-50"
        >
          {{ loading ? 'Signing in…' : 'Sign in' }}
        </button>
      </form>
    </div>
  </div>
</template>
