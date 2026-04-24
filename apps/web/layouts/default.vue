<template>
  <div class="min-h-screen">
    <header class="border-b border-white/5">
      <div
        class="mx-auto flex max-w-6xl items-center justify-between px-6 py-5"
      >
        <NuxtLink to="/" class="text-lg font-semibold tracking-tight"
          >Legion Climb</NuxtLink
        >
      </div>
    </header>

    <main class="mx-auto max-w-6xl px-6 py-10">
      <slot />
    </main>
  </div>
</template>
