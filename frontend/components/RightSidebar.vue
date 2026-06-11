<script setup lang="ts">
import type { Skill, Pick, Category } from '~/types';

defineProps<{
  recentlyAdded: Skill[];
  featuredThisWeek: Skill[];
  chadsPicks: Pick[];
}>();

function catName(s: Skill): string {
  const c = s.categoryId;
  return c && typeof c === 'object' ? (c as Category).name : '';
}
</script>

<template>
  <aside class="hidden w-80 shrink-0 space-y-4 overflow-y-auto border-l border-white/5 bg-ink-900 p-4 xl:block">
    <!-- Recently Added -->
    <section class="rounded-xl border border-white/5 bg-ink-850 p-4">
      <div class="mb-3 flex items-center justify-between">
        <h3 class="text-sm font-semibold text-white">Recently Added</h3>
        <NuxtLink to="/marketplace?sort=newest" class="text-xs font-medium text-brand-400 hover:text-brand-300">
          View all
        </NuxtLink>
      </div>
      <ul class="space-y-1">
        <li v-for="s in recentlyAdded" :key="s._id">
          <NuxtLink
            :to="`/skills/${s.slug}`"
            class="flex items-center gap-3 rounded-lg p-2 transition hover:bg-white/5"
          >
            <SkillTile :name="s.name" :icon-url="s.iconUrl" :emoji="s.icon" :size="34" rounded="rounded-lg" />
            <div class="min-w-0 flex-1">
              <p class="truncate text-[13px] font-medium text-slate-200">{{ s.name }}</p>
              <p class="truncate text-[11px] text-slate-500">{{ catName(s) }}</p>
            </div>
            <BadgePill v-if="s.badges?.isNew" variant="new" label="New" />
          </NuxtLink>
        </li>
      </ul>
    </section>

    <!-- Featured This Week (admin-curated, not fake metrics) -->
    <section class="rounded-xl border border-white/5 bg-ink-850 p-4">
      <div class="mb-3 flex items-center justify-between">
        <h3 class="text-sm font-semibold text-white">Featured This Week</h3>
        <NuxtLink to="/marketplace" class="text-xs font-medium text-brand-400 hover:text-brand-300">
          View all
        </NuxtLink>
      </div>
      <ul class="space-y-1">
        <li v-for="(s, i) in featuredThisWeek" :key="s._id">
          <NuxtLink
            :to="`/skills/${s.slug}`"
            class="flex items-center gap-3 rounded-lg p-2 transition hover:bg-white/5"
          >
            <span class="w-4 text-center text-sm font-bold text-slate-500">{{ i + 1 }}</span>
            <SkillTile :name="s.name" :icon-url="s.iconUrl" :emoji="s.icon" :size="30" rounded="rounded-md" />
            <div class="min-w-0 flex-1">
              <p class="truncate text-[13px] font-medium text-slate-200">{{ s.name }}</p>
              <p class="truncate text-[11px] text-slate-500">{{ catName(s) }}</p>
            </div>
          </NuxtLink>
        </li>
      </ul>
    </section>

    <!-- Chad's Picks (mixed skills + apps) -->
    <section class="rounded-xl border border-white/5 bg-ink-850 p-4">
      <div class="mb-3 flex items-center justify-between">
        <h3 class="text-sm font-semibold text-white">Chad's Picks</h3>
        <NuxtLink to="/chads-skills" class="text-xs font-medium text-brand-400 hover:text-brand-300">
          View all
        </NuxtLink>
      </div>
      <ul class="space-y-1">
        <li v-for="(pick, i) in chadsPicks" :key="i">
          <div class="flex items-center gap-3 rounded-lg p-2 transition hover:bg-white/5">
            <SkillTile :name="pick.item.name" :icon-url="(pick.item as any).iconUrl" :emoji="(pick.item as any).icon" :size="30" rounded="rounded-md" />
            <div class="min-w-0 flex-1">
              <p class="truncate text-[13px] font-medium text-slate-200">{{ pick.item.name }}</p>
              <p class="truncate text-[11px] text-slate-500">{{ pick.item.shortDescription }}</p>
            </div>
          </div>
        </li>
      </ul>
    </section>
  </aside>
</template>
