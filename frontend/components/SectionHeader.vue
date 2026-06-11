<script setup lang="ts">
defineProps<{ title: string; subtitle?: string; icon?: string; iconColor?: string; viewAll?: string }>();
</script>

<template>
  <div class="mb-4 flex items-end justify-between">
    <div>
      <h2 class="flex items-center gap-2 text-lg font-bold text-white">
        <span v-if="icon" :class="iconColor || 'text-brand-400'"><Icon :name="icon" :size="20" /></span>
        {{ title }}
      </h2>
      <p v-if="subtitle" class="mt-0.5 text-sm text-slate-400">{{ subtitle }}</p>
    </div>
    <NuxtLink
      v-if="viewAll"
      :to="viewAll"
      class="flex items-center gap-1 text-sm font-medium text-brand-400 transition hover:text-brand-300"
    >
      View all <Icon name="arrow-right" :size="15" />
    </NuxtLink>
  </div>
</template>
