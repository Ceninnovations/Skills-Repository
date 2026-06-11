<script setup lang="ts">
import type { Skill, Category } from '~/types';

const props = defineProps<{ skill?: Skill | null; categories: Category[] }>();

const api = useApi();
const auth = useAuthStore();
const saving = ref(false);
const error = ref('');

// Helpers to convert between arrays and comma text.
const toText = (a?: string[]) => (a || []).join(', ');
const toArr = (t: string) => t.split(',').map((x) => x.trim()).filter(Boolean);

const s = props.skill;
const f = reactive({
  name: s?.name || '',
  slug: s?.slug || '',
  categoryId: (typeof s?.categoryId === 'object' ? (s?.categoryId as Category)?._id : s?.categoryId) || '',
  shortDescription: s?.shortDescription || '',
  longDescription: s?.longDescription || '',
  tags: toText(s?.tags),
  icon: s?.icon || '',
  iconUrl: s?.iconUrl || '',
  zipFileUrl: s?.zipFileUrl || '',
  externalUrl: s?.externalUrl || '',
  version: s?.version || '1.0.0',
  releaseNotes: (s as any)?.releaseNotes || '',
  apiKeys: toText((s as any)?.requirements?.apiKeys),
  accounts: toText((s as any)?.requirements?.accounts),
  environmentVariables: toText((s as any)?.requirements?.environmentVariables),
  setupInstructions: (s as any)?.requirements?.setupInstructions || '',
  chadRecommended: s?.badges?.chadRecommended || false,
  premium: s?.badges?.premium || false,
  official: s?.badges?.official || false,
  isNew: s?.badges?.isNew || false,
  status: s?.status || 'draft',
  sortOrder: (s as any)?.sortOrder ?? 0,
});

const uploadingZip = ref(false);
const uploadingIcon = ref(false);

async function uploadFile(file: File, target: 'zip' | 'icon') {
  const fd = new FormData();
  fd.append('file', file);
  const flag = target === 'zip' ? uploadingZip : uploadingIcon;
  flag.value = true;
  try {
    const res = await api.post<{ url: string }>('/api/admin/uploads', fd);
    if (target === 'zip') f.zipFileUrl = res.url;
    else f.iconUrl = res.url;
  } catch (e: any) {
    error.value = e?.data?.message || 'Upload failed';
  } finally {
    flag.value = false;
  }
}
const onZip = (e: Event) => {
  const file = (e.target as HTMLInputElement).files?.[0];
  if (file) uploadFile(file, 'zip');
};
const onIcon = (e: Event) => {
  const file = (e.target as HTMLInputElement).files?.[0];
  if (file) uploadFile(file, 'icon');
};

function payload(status?: string) {
  return {
    name: f.name,
    slug: f.slug || undefined,
    categoryId: f.categoryId,
    shortDescription: f.shortDescription,
    longDescription: f.longDescription,
    tags: toArr(f.tags),
    icon: f.icon,
    iconUrl: f.iconUrl,
    zipFileUrl: f.zipFileUrl,
    externalUrl: f.externalUrl,
    version: f.version,
    releaseNotes: f.releaseNotes,
    requirements: {
      apiKeys: toArr(f.apiKeys),
      accounts: toArr(f.accounts),
      environmentVariables: toArr(f.environmentVariables),
      setupInstructions: f.setupInstructions,
    },
    badges: {
      chadRecommended: f.chadRecommended,
      premium: f.premium,
      official: f.official,
      isNew: f.isNew,
    },
    status: status || f.status,
    sortOrder: Number(f.sortOrder) || 0,
  };
}

async function save(publish = false) {
  error.value = '';
  if (!f.name || !f.categoryId) {
    error.value = 'Name and category are required.';
    return;
  }
  saving.value = true;
  try {
    const body = payload(publish ? undefined : f.status);
    let saved: Skill;
    if (s?._id) {
      saved = await api.patch<Skill>(`/api/admin/skills/${s._id}`, body);
      if (publish) await api.post(`/api/admin/skills/${s._id}/publish`);
    } else {
      saved = await api.post<Skill>('/api/admin/skills', body);
      if (publish) await api.post(`/api/admin/skills/${saved._id}/publish`);
    }
    navigateTo('/admin/skills');
  } catch (e: any) {
    error.value = e?.data?.message || 'Save failed';
  } finally {
    saving.value = false;
  }
}

const inputClass =
  'w-full rounded-lg border border-white/10 bg-ink-850 px-3 py-2 text-sm text-slate-200 outline-none focus:border-brand-600/50';
</script>

<template>
  <div class="mx-auto max-w-3xl space-y-6">
    <p v-if="error" class="rounded-lg bg-red-500/10 px-4 py-2 text-sm text-red-400 ring-1 ring-red-500/30">
      {{ error }}
    </p>

    <!-- Basic info -->
    <section class="rounded-xl border border-white/5 bg-ink-900 p-5">
      <h2 class="mb-4 text-sm font-semibold uppercase tracking-wide text-slate-500">Basic Information</h2>
      <div class="grid gap-4 sm:grid-cols-2">
        <div>
          <label class="mb-1 block text-xs text-slate-400">Name *</label>
          <input v-model="f.name" :class="inputClass" />
        </div>
        <div>
          <label class="mb-1 block text-xs text-slate-400">Slug (auto if blank)</label>
          <input v-model="f.slug" :class="inputClass" placeholder="my-skill" />
        </div>
        <div>
          <label class="mb-1 block text-xs text-slate-400">Category *</label>
          <select v-model="f.categoryId" :class="inputClass">
            <option value="" disabled>Select a category</option>
            <option v-for="c in categories" :key="c._id" :value="c._id">{{ c.name }}</option>
          </select>
        </div>
        <div>
          <label class="mb-1 block text-xs text-slate-400">Emoji icon</label>
          <input v-model="f.icon" :class="inputClass" placeholder="🚀" />
        </div>
        <div class="sm:col-span-2">
          <label class="mb-1 block text-xs text-slate-400">Short description</label>
          <input v-model="f.shortDescription" :class="inputClass" />
        </div>
        <div class="sm:col-span-2">
          <label class="mb-1 block text-xs text-slate-400">Long description</label>
          <textarea v-model="f.longDescription" rows="4" :class="inputClass" />
        </div>
        <div class="sm:col-span-2">
          <label class="mb-1 block text-xs text-slate-400">Tags / features (comma separated)</label>
          <input v-model="f.tags" :class="inputClass" placeholder="API Integration, Automation" />
        </div>
      </div>
    </section>

    <!-- Package -->
    <section class="rounded-xl border border-white/5 bg-ink-900 p-5">
      <h2 class="mb-4 text-sm font-semibold uppercase tracking-wide text-slate-500">Skill Package</h2>
      <div class="grid gap-4 sm:grid-cols-2">
        <div class="sm:col-span-2">
          <label class="mb-1 block text-xs text-slate-400">Upload ZIP</label>
          <input type="file" accept=".zip" :class="inputClass" @change="onZip" />
          <p v-if="uploadingZip" class="mt-1 text-xs text-slate-500">Uploading…</p>
          <p v-else-if="f.zipFileUrl" class="mt-1 truncate text-xs text-emerald-400">✓ {{ f.zipFileUrl }}</p>
        </div>
        <div class="sm:col-span-2">
          <label class="mb-1 block text-xs text-slate-400">…or external download URL</label>
          <input v-model="f.externalUrl" :class="inputClass" placeholder="https://…" />
        </div>
        <div>
          <label class="mb-1 block text-xs text-slate-400">Version</label>
          <input v-model="f.version" :class="inputClass" />
        </div>
        <div>
          <label class="mb-1 block text-xs text-slate-400">Icon image (optional)</label>
          <input type="file" accept="image/*" :class="inputClass" @change="onIcon" />
          <p v-if="uploadingIcon" class="mt-1 text-xs text-slate-500">Uploading…</p>
        </div>
        <div class="sm:col-span-2">
          <label class="mb-1 block text-xs text-slate-400">Release notes</label>
          <textarea v-model="f.releaseNotes" rows="2" :class="inputClass" />
        </div>
      </div>
    </section>

    <!-- Requirements -->
    <section class="rounded-xl border border-white/5 bg-ink-900 p-5">
      <h2 class="mb-4 text-sm font-semibold uppercase tracking-wide text-slate-500">Requirements</h2>
      <div class="grid gap-4 sm:grid-cols-2">
        <div>
          <label class="mb-1 block text-xs text-slate-400">API keys (comma)</label>
          <input v-model="f.apiKeys" :class="inputClass" />
        </div>
        <div>
          <label class="mb-1 block text-xs text-slate-400">Accounts (comma)</label>
          <input v-model="f.accounts" :class="inputClass" />
        </div>
        <div class="sm:col-span-2">
          <label class="mb-1 block text-xs text-slate-400">Environment variables (comma)</label>
          <input v-model="f.environmentVariables" :class="inputClass" />
        </div>
        <div class="sm:col-span-2">
          <label class="mb-1 block text-xs text-slate-400">Setup instructions</label>
          <textarea v-model="f.setupInstructions" rows="3" :class="inputClass" />
        </div>
      </div>
    </section>

    <!-- Visibility -->
    <section class="rounded-xl border border-white/5 bg-ink-900 p-5">
      <h2 class="mb-4 text-sm font-semibold uppercase tracking-wide text-slate-500">Visibility & Featuring</h2>
      <div class="grid gap-4 sm:grid-cols-2">
        <div>
          <label class="mb-1 block text-xs text-slate-400">Status</label>
          <select v-model="f.status" :class="inputClass">
            <option value="draft">Draft</option>
            <option value="published">Published</option>
            <option value="archived">Archived</option>
          </select>
        </div>
        <div>
          <label class="mb-1 block text-xs text-slate-400">Sort order</label>
          <input v-model="f.sortOrder" type="number" :class="inputClass" />
        </div>
      </div>
      <div class="mt-4 flex flex-wrap gap-4 text-sm text-slate-300">
        <label class="flex items-center gap-2"><input v-model="f.chadRecommended" type="checkbox" /> Chad Recommended</label>
        <label class="flex items-center gap-2"><input v-model="f.premium" type="checkbox" /> Premium</label>
        <label class="flex items-center gap-2"><input v-model="f.official" type="checkbox" /> Official</label>
        <label class="flex items-center gap-2"><input v-model="f.isNew" type="checkbox" /> New</label>
      </div>
    </section>

    <!-- Actions -->
    <div class="flex items-center justify-end gap-2 pb-10">
      <NuxtLink to="/admin/skills" class="rounded-lg border border-white/10 px-4 py-2 text-sm text-slate-300 hover:bg-white/5">
        Cancel
      </NuxtLink>
      <button
        :disabled="saving"
        class="rounded-lg border border-white/10 px-4 py-2 text-sm font-medium text-slate-200 hover:bg-white/5 disabled:opacity-50"
        @click="save(false)"
      >
        Save {{ f.status === 'published' ? '' : 'Draft' }}
      </button>
      <button
        v-if="auth.canPublish"
        :disabled="saving"
        class="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-500 disabled:opacity-50"
        @click="save(true)"
      >
        {{ saving ? 'Saving…' : 'Save & Publish' }}
      </button>
    </div>
  </div>
</template>
