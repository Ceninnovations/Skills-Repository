<script setup lang="ts">
defineProps<{ variant?: 'chad' | 'premium' | 'official' | 'new' | 'category'; label: string }>();

const styles: Record<string, string> = {
  chad: 'bg-amber-400/15 text-amber-300 ring-amber-400/30',
  premium: 'bg-violet-400/15 text-violet-300 ring-violet-400/30',
  official: 'bg-sky-400/15 text-sky-300 ring-sky-400/30',
  new: 'bg-emerald-400/15 text-emerald-300 ring-emerald-400/30',
  category: 'bg-white/5 text-slate-400 ring-white/10',
};
</script>

<template>
  <span
    :class="[
      'inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-medium ring-1',
      styles[variant ?? 'category'],
    ]"
  >
    {{ label }}
  </span>
</template>
