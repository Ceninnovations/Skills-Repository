<script setup lang="ts">
import type { Paginated, Skill } from '~/types';

const route = useRoute();
const api = useApi();
const slug = route.params.slug as string;

const { data: result } = await useAsyncData(`cat-${slug}`, () =>
  api.get<Paginated<Skill>>(`/api/skills?category=${slug}&limit=48`),
);
</script>

<template>
  <main class="min-w-0 flex-1 overflow-y-auto px-6 py-6">
    <div class="mx-auto max-w-5xl">
      <NuxtLink to="/" class="mb-4 inline-flex items-center gap-1 text-sm text-slate-400 hover:text-white">
        <Icon name="chevron-right" :size="14" class="rotate-180" /> Marketplace
      </NuxtLink>
      <h1 class="text-2xl font-bold capitalize text-white">{{ slug.replace(/-/g, ' ') }}</h1>
      <p class="mt-1 text-sm text-slate-400">{{ result?.total ?? 0 }} skills</p>

      <div v-if="result?.items.length" class="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        <SkillCard v-for="skill in result.items" :key="skill._id" :skill="skill" variant="compact" />
      </div>
      <p v-else class="py-16 text-center text-slate-500">No skills in this category yet.</p>
    </div>
  </main>
</template>
