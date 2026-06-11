<script setup lang="ts">
const auth = useAuthStore();
const route = useRoute();
onMounted(() => auth.init());

const nav = [
  { to: '/admin', label: 'Dashboard', icon: 'home', exact: true },
  { to: '/admin/skills', label: 'Skills', icon: 'puzzle' },
];

function active(item: { to: string; exact?: boolean }) {
  return item.exact ? route.path === item.to : route.path.startsWith(item.to);
}

async function doLogout() {
  await auth.logout();
  navigateTo('/admin/login');
}
</script>

<template>
  <div class="flex h-screen overflow-hidden bg-ink-950">
    <!-- Admin sidebar -->
    <aside class="flex w-60 shrink-0 flex-col border-r border-white/5 bg-ink-900">
      <div class="flex items-center gap-2.5 px-5 py-5">
        <span class="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-white">
          <Icon name="diamond" :size="18" />
        </span>
        <div>
          <p class="text-sm font-bold leading-tight text-white">Skills Repository</p>
          <p class="text-[11px] text-slate-500">Admin</p>
        </div>
      </div>

      <nav class="flex-1 px-3 py-2">
        <NuxtLink
          v-for="item in nav"
          :key="item.to"
          :to="item.to"
          :class="[
            'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition',
            active(item)
              ? 'bg-brand-600/15 text-brand-400 ring-1 ring-brand-600/30'
              : 'text-slate-300 hover:bg-white/5 hover:text-white',
          ]"
        >
          <Icon :name="item.icon" :size="18" />
          {{ item.label }}
        </NuxtLink>
      </nav>

      <NuxtLink
        to="/"
        class="mx-3 mb-2 flex items-center gap-2 rounded-lg px-3 py-2 text-xs text-slate-400 transition hover:bg-white/5 hover:text-white"
      >
        <Icon name="arrow-right" :size="14" class="rotate-180" /> View marketplace
      </NuxtLink>
    </aside>

    <div class="flex min-w-0 flex-1 flex-col">
      <header class="flex items-center justify-between border-b border-white/5 bg-ink-900 px-6 py-3">
        <h1 class="text-sm font-semibold text-slate-300">Admin</h1>
        <div class="flex items-center gap-3">
          <span class="text-sm text-slate-400">{{ auth.user?.name }} · {{ auth.user?.role }}</span>
          <button
            class="flex items-center gap-1.5 rounded-lg border border-white/10 px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:bg-white/5 hover:text-white"
            @click="doLogout"
          >
            <Icon name="logout" :size="14" /> Logout
          </button>
        </div>
      </header>

      <main class="min-h-0 flex-1 overflow-y-auto p-6">
        <slot />
      </main>
    </div>
  </div>
</template>
