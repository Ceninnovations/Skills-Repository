<script setup lang="ts">
import type { HomepagePayload } from '~/types';

const api = useApi();
const { data: home } = await useAsyncData('homepage', () =>
  api.get<HomepagePayload>('/api/marketplace/homepage'),
);

// Sections sorted + filtered by the admin homepage config.
const sections = computed(() =>
  [...(home.value?.config.sections || [])]
    .filter((s) => s.enabled)
    .sort((a, b) => a.sortOrder - b.sortOrder),
);

const allSkillsFilter = ref('all');
const filteredAllSkills = computed(() => {
  const skills = home.value?.allSkills || [];
  if (allSkillsFilter.value === 'all') return skills;
  return skills.filter((s) => {
    const c = s.categoryId;
    return c && typeof c === 'object' && (c as any).slug === allSkillsFilter.value;
  });
});
</script>

<template>
  <!-- Main scroll column -->
  <main class="min-w-0 flex-1 overflow-y-auto px-6 py-6">
    <div v-if="home" class="mx-auto max-w-5xl space-y-10">
      <template v-for="section in sections" :key="section.key">
        <!-- Chad's Skills -->
        <section v-if="section.key === 'chads_skills' && home.chadsSkills.length">
          <SectionHeader
            :title="section.title"
            subtitle="Hand-picked by Chad. The skills he uses and recommends."
            icon="star"
            icon-color="text-amber-400"
            view-all="/chads-skills"
          />
          <!-- One clean row (no wrap, no scroll); "View all" covers the rest -->
          <div class="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            <SkillCard
              v-for="skill in home.chadsSkills.slice(0, 5)"
              :key="skill._id"
              :skill="skill"
              variant="chad"
            />
          </div>
        </section>

        <!-- Titanium Software Suite -->
        <section v-else-if="section.key === 'titanium_suite' && home.titaniumApps.length">
          <SectionHeader
            :title="section.title"
            subtitle="The all-in-one software platform built by Chad and the Titanium team."
            icon="diamond"
            view-all="/titanium-suite"
          />
          <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <TitaniumCard v-for="app in home.titaniumApps" :key="app._id" :app="app" />
          </div>
        </section>

        <!-- Browse by Category -->
        <section v-else-if="section.key === 'categories' && home.categories.length">
          <SectionHeader :title="section.title" view-all="/categories" />
          <div class="flex flex-wrap gap-2.5">
            <NuxtLink
              v-for="cat in home.categories"
              :key="cat._id"
              :to="`/categories/${cat.slug}`"
              class="flex items-center gap-2 rounded-xl border border-white/5 bg-ink-850 px-4 py-3 text-sm font-medium text-slate-200 transition hover:border-white/15 hover:bg-ink-800"
            >
              <span :style="{ color: cat.color }"><Icon :name="cat.icon" :size="18" /></span>
              {{ cat.name }}
              <span v-if="cat.skillCount" class="text-xs text-slate-500">{{ cat.skillCount }}</span>
            </NuxtLink>
          </div>
        </section>

        <!-- All Skills -->
        <section v-else-if="section.key === 'all_skills'">
          <SectionHeader :title="section.title" />
          <div class="mb-4 flex flex-wrap items-center gap-2">
            <button
              :class="[
                'rounded-lg px-3 py-1.5 text-xs font-medium transition',
                allSkillsFilter === 'all' ? 'bg-brand-600 text-white' : 'bg-ink-850 text-slate-400 hover:text-white',
              ]"
              @click="allSkillsFilter = 'all'"
            >
              All
            </button>
            <button
              v-for="cat in home.categories.slice(0, 5)"
              :key="cat._id"
              :class="[
                'rounded-lg px-3 py-1.5 text-xs font-medium transition',
                allSkillsFilter === cat.slug ? 'bg-brand-600 text-white' : 'bg-ink-850 text-slate-400 hover:text-white',
              ]"
              @click="allSkillsFilter = cat.slug"
            >
              {{ cat.name }}
            </button>
          </div>
          <div class="grid grid-cols-2 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            <SkillCard v-for="skill in filteredAllSkills" :key="skill._id" :skill="skill" variant="compact" />
          </div>
        </section>
      </template>
    </div>

    <div v-else class="flex h-full items-center justify-center text-slate-500">Loading…</div>
  </main>

  <!-- Right discovery sidebar -->
  <RightSidebar
    v-if="home"
    :recently-added="home.recentlyAdded"
    :featured-this-week="home.featuredThisWeek"
    :chads-picks="home.chadsPicks"
  />
</template>
