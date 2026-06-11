<script setup lang="ts">
const props = withDefaults(defineProps<{ name: string; size?: number }>(), {
  size: 20,
});

// 24x24 stroke icon paths (Heroicons-ish). Fallback to a generic dot grid.
const PATHS: Record<string, string> = {
  sparkles: 'M9.8 4.6l1 2.6 2.6 1-2.6 1-1 2.6-1-2.6-2.6-1 2.6-1zM17 13l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z',
  megaphone: 'M3 11v2a1 1 0 001 1h2l4 4V6L6 10H4a1 1 0 00-1 1zm12-5v12a4 4 0 000-12z',
  users: 'M8 11a3 3 0 100-6 3 3 0 000 6zm8 0a3 3 0 100-6m1 11v-1a4 4 0 00-4-4H7a4 4 0 00-4 4v1m14 0v-1a4 4 0 00-3-3.87',
  bolt: 'M13 3L4 14h6l-1 7 9-11h-6z',
  pencil: 'M4 20h4L18.5 9.5a2.1 2.1 0 00-3-3L5 17v3zM13.5 6.5l3 3',
  code: 'M8 9l-3 3 3 3m8-6l3 3-3 3M14 5l-4 14',
  chat: 'M4 5h16v10H8l-4 4z',
  cloud: 'M7 18h9a4 4 0 00.4-7.98A5.5 5.5 0 006 9.5 3.5 3.5 0 007 16z',
  palette: 'M12 3a9 9 0 100 18c1.7 0 1.5-2 2.5-3 .8-.8 3.5 0 3.5-3a9 9 0 00-8-9zM7.5 12a1 1 0 100-2 1 1 0 000 2zm3-3a1 1 0 100-2 1 1 0 000 2zm5 0a1 1 0 100-2 1 1 0 000 2z',
  dollar: 'M12 3v18m4-14c0-1.7-1.8-3-4-3S8 5.3 8 7s1.8 3 4 3 4 1.3 4 3-1.8 3-4 3-4-1.3-4-3',
  check: 'M5 12l4 4L19 7',
  chart: 'M4 20V10m5 10V4m5 16v-7m5 7V8',
  grid: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
  // UI
  home: 'M4 11l8-7 8 7M6 10v9h12v-9',
  search: 'M11 19a8 8 0 100-16 8 8 0 000 16zm10 2l-4.3-4.3',
  bell: 'M6 9a6 6 0 1112 0c0 5 2 6 2 6H4s2-1 2-6zm4 11a2 2 0 004 0',
  star: 'M12 4l2.4 5 5.6.6-4 3.7 1 5.5-5-2.8-5 2.8 1-5.5-4-3.7 5.6-.6z',
  diamond: 'M6 3h12l3 6-9 12L3 9z',
  plus: 'M12 5v14M5 12h14',
  'chevron-right': 'M9 6l6 6-6 6',
  'arrow-right': 'M5 12h14M13 6l6 6-6 6',
  'external-link': 'M14 5h5v5M19 5l-7 7M19 13v6H5V5h6',
  download: 'M12 4v10m0 0l-4-4m4 4l4-4M5 19h14',
  'puzzle': 'M9 4h6v3a2 2 0 104 0h1v6h-3a2 2 0 100 4h3v3H9v-3a2 2 0 10-4 0H4V11h3a2 2 0 100-4H4V4z',
  logout: 'M15 12H4m0 0l4-4m-4 4l4 4M14 4h5v16h-5',
  info: 'M12 21a9 9 0 100-18 9 9 0 000 18zM12 11v5M12 7.6h.01',
  close: 'M6 6l12 12M18 6L6 18',
};

const d = computed(() => PATHS[props.name] ?? PATHS.grid);
const fillStyle = computed(() => props.name === 'grid' && !PATHS[props.name]);
</script>

<template>
  <svg
    :width="size"
    :height="size"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.7"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <path :d="d" />
  </svg>
</template>
