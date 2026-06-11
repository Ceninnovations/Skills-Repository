<script setup lang="ts">
import type { Category } from '~/types';

definePageMeta({ layout: 'admin', middleware: 'admin' });

const api = useApi();
const { data: categories } = await useAsyncData(
  'new-skill-cats',
  () => api.get<Category[]>('/api/admin/categories'),
  { server: false },
);
</script>

<template>
  <div class="mx-auto max-w-3xl">
    <NuxtLink to="/admin/skills" class="mb-4 inline-flex items-center gap-1 text-sm text-slate-400 hover:text-white">
      <Icon name="chevron-right" :size="14" class="rotate-180" /> Skills
    </NuxtLink>
    <h1 class="mb-6 text-2xl font-bold text-white">New Skill</h1>
    <SkillForm :categories="categories || []" />
  </div>
</template>
