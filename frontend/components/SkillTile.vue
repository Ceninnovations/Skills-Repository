<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    name: string;
    iconUrl?: string;
    emoji?: string;
    color?: string;
    size?: number;
    rounded?: string;
  }>(),
  { size: 48, rounded: 'rounded-xl' },
);

const initials = computed(() =>
  props.name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase(),
);

// Deterministic gradient from the name so tiles look varied but stable.
const gradient = computed(() => {
  if (props.color) return `linear-gradient(135deg, ${props.color}, ${props.color}99)`;
  let h = 0;
  for (const c of props.name) h = (h * 31 + c.charCodeAt(0)) % 360;
  return `linear-gradient(135deg, hsl(${h} 70% 55%), hsl(${(h + 40) % 360} 70% 45%))`;
});
</script>

<template>
  <div
    :class="['flex items-center justify-center overflow-hidden ring-1 ring-white/10', rounded]"
    :style="{ width: size + 'px', height: size + 'px', background: iconUrl ? '#141722' : gradient }"
  >
    <img v-if="iconUrl" :src="iconUrl" :alt="name" class="h-full w-full object-cover" />
    <span v-else-if="emoji" :style="{ fontSize: size * 0.5 + 'px', lineHeight: 1 }">{{ emoji }}</span>
    <span v-else class="font-bold text-white" :style="{ fontSize: size * 0.34 + 'px' }">{{ initials }}</span>
  </div>
</template>
