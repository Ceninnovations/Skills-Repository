<script setup lang="ts">
import type { TitaniumApp } from '~/types';

const props = defineProps<{ app: TitaniumApp }>();

const asset = useAsset();
const appHref = computed(() => asset(props.app.applicationUrl));
const accent = computed(() => props.app.accentColor || '#3b82f6');
const bg = computed(
  () => `radial-gradient(120% 120% at 50% 0%, ${accent.value}33 0%, #141722 60%)`,
);
</script>

<template>
  <div
    class="flex flex-col items-center rounded-2xl border border-white/10 p-6 text-center transition hover:border-white/20"
    :style="{ background: bg }"
  >
    <div
      class="flex h-16 w-16 items-center justify-center rounded-2xl ring-1 ring-white/15"
      :style="{ background: `linear-gradient(135deg, ${accent}, ${accent}aa)` }"
    >
      <SkillTile
        v-if="app.iconUrl"
        :name="app.name"
        :icon-url="app.iconUrl"
        :size="64"
        rounded="rounded-2xl"
      />
      <span v-else-if="app.icon" class="text-3xl">{{ app.icon }}</span>
      <span v-else class="text-2xl font-extrabold text-white">{{ app.name[0] }}</span>
    </div>

    <h3 class="mt-4 text-lg font-bold text-white">{{ app.name }}</h3>
    <p class="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-300">{{ app.shortDescription }}</p>

    <a
      :href="appHref"
      target="_blank"
      rel="noopener"
      class="mt-5 inline-flex items-center gap-2 rounded-lg bg-white/10 px-4 py-2 text-sm font-semibold text-white ring-1 ring-white/15 transition hover:bg-white/15"
    >
      {{ app.buttonLabel }}
      <Icon name="download" :size="15" />
    </a>
  </div>
</template>
