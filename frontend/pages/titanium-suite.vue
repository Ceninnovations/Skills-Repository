<script setup lang="ts">
import type { TitaniumApp } from '~/types';

const api = useApi();
const { data: apps } = await useAsyncData('suite-page', () =>
  api.get<TitaniumApp[]>('/api/titanium-apps'),
);
</script>

<template>
  <main class="min-w-0 flex-1 overflow-y-auto px-6 py-6">
    <div class="mx-auto max-w-5xl">
      <SectionHeader
        title="Titanium Software Suite"
        subtitle="The all-in-one software platform built by Chad and the Titanium team."
        icon="diamond"
      />
      <div v-if="apps?.length" class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <TitaniumCard v-for="app in apps" :key="app._id" :app="app" />
      </div>
      <p v-else class="py-16 text-center text-slate-500">No apps available.</p>
    </div>
  </main>
</template>
