<script setup lang="ts">
import type { Category, Skill } from '~/types';

definePageMeta({ layout: 'admin', middleware: 'admin' });

const route = useRoute();
const api = useApi();
const id = route.params.id as string;

const { data, error } = await useAsyncData(
  `edit-skill-${id}`,
  async () => {
    const [skill, categories] = await Promise.all([
      api.get<Skill>(`/api/admin/skills/${id}`),
      api.get<Category[]>('/api/admin/categories'),
    ]);
    return { skill, categories };
  },
  { server: false },
);
</script>

<template>
  <div class="mx-auto max-w-3xl">
    <NuxtLink to="/admin/skills" class="mb-4 inline-flex items-center gap-1 text-sm text-slate-400 hover:text-white">
      <Icon name="chevron-right" :size="14" class="rotate-180" /> Skills
    </NuxtLink>
    <h1 class="mb-6 text-2xl font-bold text-white">Edit Skill</h1>
    <SkillForm v-if="data?.skill" :skill="data.skill" :categories="data.categories || []" />
    <p v-else-if="error" class="text-slate-500">Skill not found.</p>
  </div>
</template>
