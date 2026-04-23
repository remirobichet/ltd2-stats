<template>
  <div class="space-y-6">
    <UiCard class="surface border-border/80">
      <div class="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div class="flex items-center gap-4">
          <UiSkeleton class="h-16 w-16 rounded-2xl" />
          <div class="space-y-2">
            <UiSkeleton class="h-4 w-24" />
            <UiSkeleton class="h-9 w-48" />
            <UiSkeleton class="h-4 w-32" />
          </div>
        </div>

        <div class="space-y-2">
          <UiSkeleton class="h-10 w-36" />
          <UiSkeleton class="h-4 w-40" />
        </div>
      </div>
    </UiCard>

    <div class="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      <UiCard v-for="index in 6" :key="index" class="surface border-border/80">
        <UiSkeleton class="h-4 w-20" />
        <UiSkeleton class="mt-6 h-8 w-28" />
        <UiSkeleton class="mt-3 h-4 w-36" />
      </UiCard>
    </div>
  </div>
</template>
