<script setup lang="ts">
import type { Category } from '~/types';

const api = useApi();
const { data: categories } = await useAsyncData('sidebar-categories', () =>
  api.get<Category[]>('/api/categories'),
);

const route = useRoute();
const isActive = (path: string) => route.path === path;

const navItems = [
  { to: '/', label: 'Marketplace', icon: 'home' },
  { to: '/chads-skills', label: "Chad's Skills", icon: 'star' },
  { to: '/titanium-suite', label: 'Titanium Suite', icon: 'diamond' },
];
</script>

<template>
  <aside class="flex h-full w-64 shrink-0 flex-col border-r border-white/5 bg-ink-900">
    <!-- Brand -->
    <NuxtLink to="/" class="flex items-center gap-2.5 px-5 py-5">
      <span class="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-white">
        <Icon name="diamond" :size="18" />
      </span>
      <span class="text-[15px] font-bold tracking-tight text-white">Skills Repository</span>
    </NuxtLink>

    <nav class="flex-1 overflow-y-auto px-3 pb-6">
      <!-- Primary nav -->
      <NuxtLink
        v-for="item in navItems"
        :key="item.to"
        :to="item.to"
        :class="[
          'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition',
          isActive(item.to)
            ? 'bg-brand-600/15 text-brand-400 ring-1 ring-brand-600/30'
            : 'text-slate-300 hover:bg-white/5 hover:text-white',
        ]"
      >
        <Icon :name="item.icon" :size="18" />
        {{ item.label }}
      </NuxtLink>

      <!-- Categories -->
      <p class="px-3 pb-2 pt-6 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
        Categories
      </p>
      <NuxtLink
        v-for="cat in categories || []"
        :key="cat._id"
        :to="`/categories/${cat.slug}`"
        class="flex items-center gap-3 rounded-lg px-3 py-1.5 text-[13px] text-slate-400 transition hover:bg-white/5 hover:text-white"
      >
        <span :style="{ color: cat.color }"><Icon :name="cat.icon" :size="16" /></span>
        {{ cat.name }}
      </NuxtLink>
    </nav>

    <!-- Build your own -->
    <div class="m-3 rounded-xl border border-white/10 bg-ink-850 p-4">
      <p class="text-sm font-semibold text-white">Build Your Own</p>
      <p class="mt-1 text-xs text-slate-400">
        Create custom skills, agents or integrations with the OpenClaw SDK.
      </p>
      <NuxtLink
        to="/admin/skills/new"
        class="mt-3 flex items-center justify-center gap-2 rounded-lg border border-brand-600/40 bg-brand-600/10 px-3 py-2 text-xs font-semibold text-brand-400 transition hover:bg-brand-600/20"
      >
        <Icon name="plus" :size="14" />
        Create New Skill
      </NuxtLink>
    </div>
  </aside>
</template>
