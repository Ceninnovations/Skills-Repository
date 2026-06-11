<script setup lang="ts">
import type { Paginated, Skill } from '~/types';

const api = useApi();
const { data: result } = await useAsyncData('chads-skills-page', () =>
  api.get<Paginated<Skill>>('/api/skills?chadRecommended=true&limit=48'),
);
</script>

<template>
  <main class="min-w-0 flex-1 overflow-y-auto px-6 py-6">
    <div class="mx-auto max-w-5xl">
      <SectionHeader
        title="Chad's Skills"
        subtitle="Hand-picked by Chad. The skills he uses and recommends."
        icon="star"
        icon-color="text-amber-400"
      />
      <div v-if="result?.items.length" class="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        <SkillCard v-for="skill in result.items" :key="skill._id" :skill="skill" variant="chad" />
      </div>
      <p v-else class="py-16 text-center text-slate-500">No recommendations yet.</p>
    </div>
  </main>
</template>
