<script setup lang="ts">
import type { Paginated, Skill, Category, TitaniumApp } from '~/types';

definePageMeta({ layout: 'admin', middleware: 'admin' });

const api = useApi();

const { data: stats } = await useAsyncData(
  'admin-stats',
  async () => {
    const [all, published, drafts, cats, apps] = await Promise.all([
      api.get<Paginated<Skill>>('/api/admin/skills?limit=1'),
      api.get<Paginated<Skill>>('/api/admin/skills?status=published&limit=1'),
      api.get<Paginated<Skill>>('/api/admin/skills?status=draft&limit=1'),
      api.get<Category[]>('/api/admin/categories'),
      api.get<TitaniumApp[]>('/api/admin/titanium-apps'),
    ]);
    return {
      total: all.total,
      published: published.total,
      drafts: drafts.total,
      categories: cats.length,
      apps: apps.length,
    };
  },
  { server: false },
);

const cards = computed(() => [
  { label: 'Total Skills', value: stats.value?.total ?? 0, icon: 'puzzle' },
  { label: 'Published', value: stats.value?.published ?? 0, icon: 'check' },
  { label: 'Drafts', value: stats.value?.drafts ?? 0, icon: 'pencil' },
  { label: 'Categories', value: stats.value?.categories ?? 0, icon: 'grid' },
  { label: 'Titanium Apps', value: stats.value?.apps ?? 0, icon: 'diamond' },
]);
</script>

<template>
  <div class="mx-auto max-w-5xl">
    <div class="mb-6 flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-bold text-white">Dashboard</h1>
        <p class="mt-1 text-sm text-slate-400">Manage what loads on the marketplace.</p>
      </div>
      <NuxtLink
        to="/admin/skills/new"
        class="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-500"
      >
        <Icon name="plus" :size="16" /> Add New Skill
      </NuxtLink>
    </div>

    <div class="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
      <div v-for="c in cards" :key="c.label" class="rounded-xl border border-white/5 bg-ink-850 p-4">
        <div class="mb-2 text-slate-500"><Icon :name="c.icon" :size="20" /></div>
        <p class="text-2xl font-bold text-white">{{ c.value }}</p>
        <p class="text-xs text-slate-400">{{ c.label }}</p>
      </div>
    </div>

    <div class="mt-6 flex flex-wrap gap-3">
      <NuxtLink to="/admin/skills" class="rounded-lg border border-white/10 bg-ink-850 px-4 py-3 text-sm font-medium text-slate-200 transition hover:bg-ink-800">
        Manage Skills →
      </NuxtLink>
    </div>
  </div>
</template>
