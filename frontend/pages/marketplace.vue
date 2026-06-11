<script setup lang="ts">
import type { Paginated, Skill, Category } from '~/types';

const route = useRoute();
const router = useRouter();
const api = useApi();

const q = computed(() => (route.query.q as string) || '');
const category = computed(() => (route.query.category as string) || '');
const sort = ref((route.query.sort as string) || 'newest');

const { data: categories } = await useAsyncData('mp-categories', () =>
  api.get<Category[]>('/api/categories'),
);

const { data: result, refresh } = await useAsyncData(
  'mp-skills',
  () => {
    const params = new URLSearchParams();
    if (q.value) params.set('q', q.value);
    if (category.value) params.set('category', category.value);
    if (sort.value) params.set('sort', sort.value);
    params.set('limit', '48');
    return api.get<Paginated<Skill>>(`/api/skills?${params.toString()}`);
  },
  { watch: [q, category, sort] },
);

function setSort(v: string) {
  sort.value = v;
  router.replace({ query: { ...route.query, sort: v } });
}
</script>

<template>
  <main class="min-w-0 flex-1 overflow-y-auto px-6 py-6">
    <div class="mx-auto max-w-5xl">
      <div class="mb-5 flex items-end justify-between">
        <div>
          <h1 class="text-2xl font-bold text-white">
            {{ q ? `Results for “${q}”` : 'All Skills' }}
          </h1>
          <p class="mt-1 text-sm text-slate-400">{{ result?.total ?? 0 }} skills</p>
        </div>
        <select
          :value="sort"
          class="rounded-lg border border-white/10 bg-ink-850 px-3 py-2 text-sm text-slate-200 outline-none"
          @change="setSort(($event.target as HTMLSelectElement).value)"
        >
          <option value="newest">Newest First</option>
          <option value="oldest">Oldest First</option>
          <option value="az">A–Z</option>
          <option value="manual">Manual Sort</option>
        </select>
      </div>

      <!-- Category chips -->
      <div class="mb-5 flex flex-wrap gap-2">
        <NuxtLink
          to="/marketplace"
          :class="[
            'rounded-lg px-3 py-1.5 text-xs font-medium transition',
            !category ? 'bg-brand-600 text-white' : 'bg-ink-850 text-slate-400 hover:text-white',
          ]"
        >
          All
        </NuxtLink>
        <NuxtLink
          v-for="c in categories || []"
          :key="c._id"
          :to="{ path: '/marketplace', query: { category: c.slug } }"
          :class="[
            'rounded-lg px-3 py-1.5 text-xs font-medium transition',
            category === c.slug ? 'bg-brand-600 text-white' : 'bg-ink-850 text-slate-400 hover:text-white',
          ]"
        >
          {{ c.name }}
        </NuxtLink>
      </div>

      <div v-if="result?.items.length" class="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        <SkillCard v-for="skill in result.items" :key="skill._id" :skill="skill" variant="compact" />
      </div>
      <p v-else class="py-16 text-center text-slate-500">No skills found.</p>
    </div>
  </main>
</template>
