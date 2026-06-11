<template>
  <div class="flex h-screen overflow-hidden bg-ink-950">
    <AppSidebar />
    <div class="flex min-w-0 flex-1 flex-col">
      <AppHeader />
      <div class="flex min-h-0 flex-1 overflow-hidden">
        <slot />
      </div>
    </div>
    <SkillDrawer />
  </div>
</template>
