<script setup lang="ts">
import type { Skill, Category } from '~/types';

const props = withDefaults(
  defineProps<{ skill: Skill; variant?: 'chad' | 'compact' }>(),
  { variant: 'compact' },
);

const category = computed<Category | null>(() => {
  const c = props.skill.categoryId;
  return c && typeof c === 'object' ? (c as Category) : null;
});

const asset = useAsset();
const drawer = useSkillDrawer();
const { formatDate } = useFormat();
const installLabel = computed(() =>
  props.skill.externalUrl && !props.skill.zipFileUrl ? 'Open' : 'Download',
);
const downloadHref = computed(() => asset(props.skill.zipFileUrl || props.skill.externalUrl));

function openInfo() {
  drawer.openSkill(props.skill.slug);
}
</script>

<template>
  <div
    class="group relative flex h-full cursor-pointer flex-col rounded-xl border border-white/5 bg-ink-850 p-4 transition hover:border-white/15 hover:bg-ink-800"
    @click="openInfo"
  >
    <!-- Info: small "i" in the top-right opens the detail drawer -->
    <button
      class="absolute right-2.5 top-2.5 z-10 text-slate-500 transition hover:text-white"
      title="More information"
      @click.stop="openInfo"
    >
      <Icon name="info" :size="15" />
    </button>

    <SkillTile
      :name="skill.name"
      :icon-url="skill.iconUrl"
      :emoji="skill.icon"
      :size="variant === 'chad' ? 52 : 44"
    />

    <h3
      class="mt-3 line-clamp-1 font-semibold leading-tight text-white"
      :class="variant === 'chad' ? 'text-[15px]' : 'text-sm'"
    >
      {{ skill.name }}
    </h3>

    <p v-if="variant === 'compact'" class="mt-1 line-clamp-2 text-xs text-slate-400">
      {{ skill.shortDescription }}
    </p>

    <!-- One badge row, no wrapping -->
    <div class="mt-3 flex items-center gap-1.5 overflow-hidden">
      <BadgePill v-if="category" variant="category" :label="category.name" />
      <BadgePill v-if="skill.badges?.premium" variant="premium" label="Premium" />
      <BadgePill v-else-if="skill.badges?.isNew" variant="new" label="New" />
    </div>

    <!-- Version + last updated -->
    <p class="mt-2 text-[11px] text-slate-500">
      v{{ skill.version || '1.0.0' }}
      <span v-if="skill.updatedAt"> · Updated {{ formatDate(skill.updatedAt) }}</span>
    </p>

    <!-- Download button — fades in on hover -->
    <div
      class="mt-auto pt-3 opacity-0 transition-opacity duration-150 focus-within:opacity-100 group-hover:opacity-100"
    >
      <a
        :href="downloadHref"
        download
        class="flex items-center justify-center gap-1.5 rounded-lg bg-brand-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-brand-500"
        @click.stop
      >
        <Icon name="download" :size="14" />
        {{ installLabel }}
      </a>
    </div>
  </div>
</template>
