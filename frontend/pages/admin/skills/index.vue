<script setup lang="ts">
import type { Paginated, Skill, Category } from '~/types';

definePageMeta({ layout: 'admin', middleware: 'admin' });

const api = useApi();
const auth = useAuthStore();
const { formatDate } = useFormat();

const q = ref('');
const status = ref('');
const category = ref('');
const page = ref(1);
const busy = ref('');

const { data: result, refresh } = await useAsyncData(
  'admin-skills',
  () => {
    const p = new URLSearchParams();
    if (q.value) p.set('q', q.value);
    if (status.value) p.set('status', status.value);
    if (category.value) p.set('category', category.value);
    p.set('page', String(page.value));
    p.set('limit', '25');
    return api.get<Paginated<Skill>>(`/api/admin/skills?${p.toString()}`);
  },
  { server: false, watch: [q, status, category, page] },
);

const { data: categories } = await useAsyncData(
  'admin-skill-cats',
  () => api.get<Category[]>('/api/admin/categories'),
  { server: false },
);
const catName = (s: Skill) => {
  const c = s.categoryId;
  if (c && typeof c === 'object') return (c as Category).name;
  const found = categories.value?.find((x) => x._id === c);
  return found?.name || '—';
};

async function action(fn: () => Promise<unknown>, id: string) {
  busy.value = id;
  try {
    await fn();
    await refresh();
  } catch (e: any) {
    alert(e?.data?.message || 'Action failed');
  } finally {
    busy.value = '';
  }
}

const publish = (s: Skill) =>
  action(() => api.post(`/api/admin/skills/${s._id}/publish`), s._id);
const unpublish = (s: Skill) =>
  action(() => api.post(`/api/admin/skills/${s._id}/unpublish`), s._id);
const duplicate = (s: Skill) =>
  action(() => api.post(`/api/admin/skills/${s._id}/duplicate`), s._id);
const remove = (s: Skill) => {
  if (confirm(`Delete "${s.name}"? This cannot be undone.`)) {
    action(() => api.del(`/api/admin/skills/${s._id}`), s._id);
  }
};

const statusColor: Record<string, string> = {
  published: 'text-emerald-300 bg-emerald-400/10',
  draft: 'text-amber-300 bg-amber-400/10',
  archived: 'text-slate-400 bg-white/5',
};
</script>

<template>
  <div class="mx-auto max-w-6xl">
    <div class="mb-5 flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-bold text-white">Skills</h1>
        <p class="mt-1 text-sm text-slate-400">{{ result?.total ?? 0 }} total</p>
      </div>
      <NuxtLink
        to="/admin/skills/new"
        class="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-500"
      >
        <Icon name="plus" :size="16" /> Add New Skill
      </NuxtLink>
    </div>

    <!-- Filters -->
    <div class="mb-4 flex flex-wrap items-center gap-2">
      <div class="relative">
        <span class="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-500">
          <Icon name="search" :size="16" />
        </span>
        <input
          v-model="q"
          placeholder="Search skills…"
          class="w-64 rounded-lg border border-white/10 bg-ink-850 py-2 pl-8 pr-3 text-sm text-slate-200 outline-none focus:border-brand-600/50"
          @input="page = 1"
        />
      </div>
      <select
        v-model="status"
        class="rounded-lg border border-white/10 bg-ink-850 px-3 py-2 text-sm text-slate-200 outline-none"
        @change="page = 1"
      >
        <option value="">All statuses</option>
        <option value="published">Published</option>
        <option value="draft">Draft</option>
        <option value="archived">Archived</option>
      </select>
      <select
        v-model="category"
        class="rounded-lg border border-white/10 bg-ink-850 px-3 py-2 text-sm text-slate-200 outline-none"
        @change="page = 1"
      >
        <option value="">All categories</option>
        <option v-for="c in categories || []" :key="c._id" :value="c.slug">{{ c.name }}</option>
      </select>
      <button
        v-if="q || status || category"
        class="rounded-lg border border-white/10 px-3 py-2 text-xs text-slate-400 transition hover:bg-white/5 hover:text-white"
        @click="q = ''; status = ''; category = ''; page = 1"
      >
        Clear
      </button>
    </div>

    <!-- Table -->
    <div class="overflow-hidden rounded-xl border border-white/5">
      <table class="w-full text-left text-sm">
        <thead class="bg-ink-900 text-xs uppercase tracking-wide text-slate-500">
          <tr>
            <th class="px-4 py-3 font-medium">Skill</th>
            <th class="px-4 py-3 font-medium">Category</th>
            <th class="px-4 py-3 font-medium">Status</th>
            <th class="px-4 py-3 font-medium">Featured</th>
            <th class="px-4 py-3 font-medium">Updated</th>
            <th class="px-4 py-3 text-right font-medium">Actions</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-white/5">
          <tr v-for="s in result?.items || []" :key="s._id" class="bg-ink-850 hover:bg-ink-800">
            <td class="px-4 py-3">
              <div class="flex items-center gap-2.5">
                <SkillTile :name="s.name" :emoji="s.icon" :icon-url="s.iconUrl" :size="32" rounded="rounded-lg" />
                <div class="min-w-0">
                  <p class="truncate font-medium text-white">{{ s.name }}</p>
                  <p class="truncate text-xs text-slate-500">{{ s.slug }}</p>
                </div>
              </div>
            </td>
            <td class="px-4 py-3 text-slate-300">{{ catName(s) }}</td>
            <td class="px-4 py-3">
              <span :class="['rounded-md px-2 py-0.5 text-xs font-medium capitalize', statusColor[s.status]]">
                {{ s.status }}
              </span>
            </td>
            <td class="px-4 py-3">
              <span v-if="s.badges?.chadRecommended" class="text-amber-300" title="Chad's Skills">★</span>
              <span v-if="s.badges?.premium" class="ml-1 text-violet-300" title="Premium">◆</span>
              <span v-if="!s.badges?.chadRecommended && !s.badges?.premium" class="text-slate-600">—</span>
            </td>
            <td class="px-4 py-3 text-xs text-slate-500">{{ formatDate(s.updatedAt) }}</td>
            <td class="px-4 py-3">
              <div class="flex items-center justify-end gap-1">
                <NuxtLink
                  :to="`/admin/skills/${s._id}/edit`"
                  class="rounded-md px-2 py-1 text-xs text-slate-300 hover:bg-white/10 hover:text-white"
                >
                  Edit
                </NuxtLink>
                <button
                  v-if="auth.canPublish && s.status !== 'published'"
                  :disabled="busy === s._id"
                  class="rounded-md px-2 py-1 text-xs text-emerald-300 hover:bg-emerald-400/10 disabled:opacity-50"
                  @click="publish(s)"
                >
                  Publish
                </button>
                <button
                  v-if="auth.canPublish && s.status === 'published'"
                  :disabled="busy === s._id"
                  class="rounded-md px-2 py-1 text-xs text-amber-300 hover:bg-amber-400/10 disabled:opacity-50"
                  @click="unpublish(s)"
                >
                  Unpublish
                </button>
                <button
                  :disabled="busy === s._id"
                  class="rounded-md px-2 py-1 text-xs text-slate-400 hover:bg-white/10 hover:text-white disabled:opacity-50"
                  @click="duplicate(s)"
                >
                  Duplicate
                </button>
                <button
                  v-if="auth.canPublish"
                  :disabled="busy === s._id"
                  class="rounded-md px-2 py-1 text-xs text-red-400 hover:bg-red-400/10 disabled:opacity-50"
                  @click="remove(s)"
                >
                  Delete
                </button>
              </div>
            </td>
          </tr>
          <tr v-if="!result?.items.length">
            <td colspan="6" class="px-4 py-10 text-center text-slate-500">No skills found.</td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Pagination -->
    <div v-if="result && result.pages > 1" class="mt-4 flex items-center justify-center gap-2">
      <button
        :disabled="page <= 1"
        class="rounded-lg border border-white/10 px-3 py-1.5 text-sm text-slate-300 disabled:opacity-40"
        @click="page--"
      >
        Prev
      </button>
      <span class="text-sm text-slate-400">Page {{ page }} of {{ result.pages }}</span>
      <button
        :disabled="page >= result.pages"
        class="rounded-lg border border-white/10 px-3 py-1.5 text-sm text-slate-300 disabled:opacity-40"
        @click="page++"
      >
        Next
      </button>
    </div>
  </div>
</template>
