<script setup lang="ts">
import type { Skill, Category } from '~/types';

const { slug, open, close } = useSkillDrawer();
const api = useApi();
const asset = useAsset();
const { formatDate } = useFormat();

const skill = ref<(Skill & { relatedSkillIds?: Skill[] }) | null>(null);
const loading = ref(false);

// Fetch full detail whenever the drawer opens with a slug.
watch(
  () => [open.value, slug.value],
  async () => {
    if (open.value && slug.value) {
      loading.value = true;
      skill.value = null;
      try {
        skill.value = await api.get(`/api/skills/${slug.value}`);
      } catch {
        skill.value = null;
      } finally {
        loading.value = false;
      }
    }
  },
  { immediate: true },
);

const category = computed<Category | null>(() => {
  const c = skill.value?.categoryId;
  return c && typeof c === 'object' ? (c as Category) : null;
});
const downloadLabel = computed(() =>
  skill.value?.externalUrl && !skill.value?.zipFileUrl ? 'Open Skill' : 'Download Skill',
);
const downloadHref = computed(() => asset(skill.value?.zipFileUrl || skill.value?.externalUrl));
const req = computed(() => skill.value?.requirements as any);

// Close on Escape
function onKey(e: KeyboardEvent) {
  if (e.key === 'Escape') close();
}
onMounted(() => window.addEventListener('keydown', onKey));
onBeforeUnmount(() => window.removeEventListener('keydown', onKey));
</script>

<template>
  <Teleport to="body">
    <Transition name="overlay">
      <div v-if="open" class="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm" @click="close" />
    </Transition>
    <Transition name="slide">
      <aside
        v-if="open"
        class="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col overflow-y-auto bg-ink-900 shadow-2xl ring-1 ring-white/10"
      >
        <!-- Close -->
        <button
          class="absolute right-4 top-4 z-10 rounded-lg p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white"
          @click="close"
        >
          <Icon name="close" :size="20" />
        </button>

        <div v-if="loading" class="flex h-full items-center justify-center text-slate-500">
          Loading…
        </div>

        <div v-else-if="skill" class="p-6">
          <!-- Header -->
          <div class="flex items-start gap-4 pr-8">
            <SkillTile
              :name="skill.name"
              :icon-url="skill.iconUrl"
              :emoji="skill.icon"
              :size="64"
              rounded="rounded-2xl"
            />
            <div class="min-w-0">
              <h2 class="text-xl font-bold text-white">{{ skill.name }}</h2>
              <div class="mt-2 flex flex-wrap items-center gap-1.5">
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
          </div>

          <!-- Overview -->
          <section v-if="skill.longDescription || skill.shortDescription" class="mt-6">
            <h3 class="mb-2 text-sm font-semibold uppercase tracking-wide text-slate-500">Overview</h3>
            <p class="whitespace-pre-line text-sm leading-relaxed text-slate-300">
              {{ skill.longDescription || skill.shortDescription }}
            </p>
          </section>

          <!-- Features / tags -->
          <section v-if="skill.tags?.length" class="mt-6">
            <h3 class="mb-2 text-sm font-semibold uppercase tracking-wide text-slate-500">Features</h3>
            <div class="flex flex-wrap gap-1.5">
              <span
                v-for="t in skill.tags"
                :key="t"
                class="rounded-md bg-white/5 px-2 py-1 text-xs text-slate-300 ring-1 ring-white/10"
              >
                {{ t }}
              </span>
            </div>
          </section>

          <!-- Download (below the features) -->
          <a
            :href="downloadHref"
            download
            class="mt-6 flex items-center justify-center gap-2 rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-500"
          >
            <Icon name="download" :size="16" /> {{ downloadLabel }}
          </a>

          <!-- Requirements -->
          <section
            v-if="req && (req.apiKeys?.length || req.accounts?.length || req.environmentVariables?.length || req.setupInstructions)"
            class="mt-6"
          >
            <h3 class="mb-2 text-sm font-semibold uppercase tracking-wide text-slate-500">Requirements</h3>
            <ul class="space-y-1 text-sm text-slate-300">
              <li v-if="req.apiKeys?.length"><span class="text-slate-500">API keys:</span> {{ req.apiKeys.join(', ') }}</li>
              <li v-if="req.accounts?.length"><span class="text-slate-500">Accounts:</span> {{ req.accounts.join(', ') }}</li>
              <li v-if="req.environmentVariables?.length"><span class="text-slate-500">Env vars:</span> {{ req.environmentVariables.join(', ') }}</li>
            </ul>
            <p v-if="req.setupInstructions" class="mt-2 whitespace-pre-line text-sm text-slate-300">{{ req.setupInstructions }}</p>
          </section>

          <!-- Related -->
          <section v-if="skill.relatedSkillIds?.length" class="mt-6">
            <h3 class="mb-2 text-sm font-semibold uppercase tracking-wide text-slate-500">Related</h3>
            <div class="space-y-1">
              <button
                v-for="r in skill.relatedSkillIds"
                :key="r._id"
                class="flex w-full items-center gap-2 rounded-lg p-2 text-left transition hover:bg-white/5"
                @click="useSkillDrawer().openSkill(r.slug)"
              >
                <SkillTile :name="r.name" :icon-url="r.iconUrl" :emoji="r.icon" :size="28" rounded="rounded-md" />
                <span class="truncate text-sm text-slate-200">{{ r.name }}</span>
              </button>
            </div>
          </section>
        </div>

        <div v-else class="flex h-full items-center justify-center text-slate-500">Not found</div>
      </aside>
    </Transition>
  </Teleport>
</template>

<style scoped>
.slide-enter-active,
.slide-leave-active {
  transition: transform 0.25s ease;
}
.slide-enter-from,
.slide-leave-to {
  transform: translateX(100%);
}
.overlay-enter-active,
.overlay-leave-active {
  transition: opacity 0.2s ease;
}
.overlay-enter-from,
.overlay-leave-to {
  opacity: 0;
}
</style>
