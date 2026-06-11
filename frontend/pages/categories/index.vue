<script setup lang="ts">
import type { Category } from '~/types';

const api = useApi();
const { data: categories } = await useAsyncData('categories-index', () =>
  api.get<Category[]>('/api/categories'),
);
</script>

<template>
  <main class="min-w-0 flex-1 overflow-y-auto px-6 py-6">
    <div class="mx-auto max-w-5xl">
      <SectionHeader title="Browse by Category" />
      <div class="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        <NuxtLink
          v-for="cat in categories || []"
          :key="cat._id"
          :to="`/categories/${cat.slug}`"
          class="flex items-center gap-3 rounded-xl border border-white/5 bg-ink-850 p-4 transition hover:border-white/15 hover:bg-ink-800"
        >
          <span
            class="flex h-10 w-10 items-center justify-center rounded-lg ring-1 ring-white/10"
            :style="{ color: cat.color, background: cat.color + '1a' }"
          >
            <Icon :name="cat.icon" :size="20" />
          </span>
          <div class="min-w-0">
            <p class="truncate text-sm font-semibold text-white">{{ cat.name }}</p>
            <p class="text-xs text-slate-500">{{ cat.skillCount }} skills</p>
          </div>
        </NuxtLink>
      </div>
    </div>
  </main>
</template>
