<script setup lang="ts">
import type { Skill, Category } from '~/types';

const route = useRoute();
const api = useApi();
const slug = route.params.slug as string;

const { data: skill, error } = await useAsyncData(`skill-${slug}`, () =>
  api.get<Skill & { relatedSkillIds?: Skill[] }>(`/api/skills/${slug}`),
);

const category = computed<Category | null>(() => {
  const c = skill.value?.categoryId;
  return c && typeof c === 'object' ? (c as Category) : null;
});

const asset = useAsset();
const { formatDate } = useFormat();
const downloadLabel = computed(() =>
  skill.value?.externalUrl && !skill.value?.zipFileUrl ? 'Open Skill' : 'Download Skill',
);
const downloadHref = computed(() => asset(skill.value?.zipFileUrl || skill.value?.externalUrl));
</script>

<template>
  <main class="min-w-0 flex-1 overflow-y-auto px-6 py-6">
    <div v-if="skill" class="mx-auto max-w-3xl">
      <NuxtLink to="/" class="mb-6 inline-flex items-center gap-1 text-sm text-slate-400 hover:text-white">
        <Icon name="chevron-right" :size="14" class="rotate-180" /> Back to marketplace
      </NuxtLink>

      <!-- Header -->
      <div class="flex items-start gap-4 rounded-2xl border border-white/5 bg-ink-850 p-6">
        <SkillTile :name="skill.name" :icon-url="skill.iconUrl" :emoji="skill.icon" :size="72" rounded="rounded-2xl" />
        <div class="min-w-0 flex-1">
          <h1 class="text-2xl font-bold text-white">{{ skill.name }}</h1>
          <p class="mt-1 text-slate-400">{{ skill.shortDescription }}</p>
          <div class="mt-3 flex flex-wrap items-center gap-1.5">
            <BadgePill v-if="category" variant="category" :label="category.name" />
            <BadgePill v-if="skill.badges?.chadRecommended" variant="chad" label="Chad Recommended" />
            <BadgePill v-if="skill.badges?.premium" variant="premium" label="Premium" />
            <BadgePill v-if="skill.badges?.official" variant="official" label="Official" />
            <BadgePill v-if="skill.badges?.isNew" variant="new" label="New" />
          </div>
          <p class="mt-2 text-xs text-slate-500">
            Version {{ skill.version || '1.0.0' }}
            <span v-if="skill.updatedAt"> · Updated {{ formatDate(skill.updatedAt) }}</span>
          </p>
        </div>
        <a
          :href="downloadHref"
          download
          class="inline-flex shrink-0 items-center gap-2 rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-500"
        >
          <Icon name="download" :size="16" /> {{ downloadLabel }}
        </a>
      </div>

      <!-- Overview -->
      <section v-if="skill.longDescription" class="mt-6">
        <h2 class="mb-2 text-lg font-bold text-white">Overview</h2>
        <p class="whitespace-pre-line leading-relaxed text-slate-300">{{ skill.longDescription }}</p>
      </section>

      <!-- Requirements -->
      <section v-if="skill.requirements" class="mt-6 rounded-xl border border-white/5 bg-ink-850 p-5">
        <h2 class="mb-3 text-lg font-bold text-white">Requirements</h2>
        <dl class="grid gap-3 sm:grid-cols-2">
          <div v-if="skill.requirements.apiKeys?.length">
            <dt class="text-xs font-semibold uppercase tracking-wide text-slate-500">API Keys</dt>
            <dd class="mt-1 text-sm text-slate-300">{{ skill.requirements.apiKeys.join(', ') }}</dd>
          </div>
          <div v-if="skill.requirements.accounts?.length">
            <dt class="text-xs font-semibold uppercase tracking-wide text-slate-500">Accounts</dt>
            <dd class="mt-1 text-sm text-slate-300">{{ skill.requirements.accounts.join(', ') }}</dd>
          </div>
          <div v-if="skill.requirements.environmentVariables?.length">
            <dt class="text-xs font-semibold uppercase tracking-wide text-slate-500">Env Variables</dt>
            <dd class="mt-1 text-sm text-slate-300">{{ skill.requirements.environmentVariables.join(', ') }}</dd>
          </div>
          <div v-if="skill.requirements.minPlatformVersion">
            <dt class="text-xs font-semibold uppercase tracking-wide text-slate-500">Min Platform</dt>
            <dd class="mt-1 text-sm text-slate-300">{{ skill.requirements.minPlatformVersion }}</dd>
          </div>
        </dl>
        <div v-if="skill.requirements.setupInstructions" class="mt-4">
          <dt class="text-xs font-semibold uppercase tracking-wide text-slate-500">Setup</dt>
          <p class="mt-1 whitespace-pre-line text-sm text-slate-300">{{ skill.requirements.setupInstructions }}</p>
        </div>
      </section>

      <!-- Related -->
      <section v-if="skill.relatedSkillIds?.length" class="mt-6">
        <h2 class="mb-3 text-lg font-bold text-white">Related Skills</h2>
        <div class="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          <SkillCard v-for="r in skill.relatedSkillIds" :key="r._id" :skill="r" variant="compact" />
        </div>
      </section>
    </div>

    <div v-else-if="error" class="flex h-full flex-col items-center justify-center text-slate-500">
      <p class="text-lg">Skill not found</p>
      <NuxtLink to="/" class="mt-2 text-brand-400 hover:text-brand-300">Back to marketplace</NuxtLink>
    </div>
  </main>
</template>
