<script setup lang="ts">
const search = ref('');
function submit() {
  if (search.value.trim()) {
    navigateTo({ path: '/marketplace', query: { q: search.value.trim() } });
  }
}
</script>

<template>
  <header class="flex items-center gap-4 border-b border-white/5 bg-ink-900/80 px-6 py-3 backdrop-blur">
    <div class="relative flex-1 max-w-2xl">
      <span class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500">
        <Icon name="search" :size="18" />
      </span>
      <input
        v-model="search"
        type="text"
        placeholder="Search skills, tools and integrations..."
        class="w-full rounded-xl border border-white/10 bg-ink-850 py-2.5 pl-10 pr-16 text-sm text-slate-200 placeholder-slate-500 outline-none transition focus:border-brand-600/50"
        @keydown.enter="submit"
      />
      <span
        class="absolute right-3 top-1/2 -translate-y-1/2 rounded border border-white/10 px-1.5 py-0.5 text-[11px] text-slate-500"
      >
        ⌘ K
      </span>
    </div>

    <button class="relative text-slate-400 transition hover:text-white">
      <Icon name="bell" :size="20" />
      <span class="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-brand-600 text-[10px] font-bold text-white">3</span>
    </button>

    <div class="flex items-center gap-2.5">
      <div class="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-violet-500 text-sm font-bold text-white">
        C
      </div>
      <span class="text-sm font-medium text-slate-200">Chad D.</span>
      <Icon name="chevron-right" :size="14" class="rotate-90 text-slate-500" />
    </div>
  </header>
</template>
