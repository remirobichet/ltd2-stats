<script setup>
import { cn } from '~/lib/utils';

const props = defineProps({
  class: {
    type: String,
    default: '',
  },
});
</script>

<template>
  <div :class="cn('rounded-3xl border p-6 shadow-[0_24px_80px_rgba(0,0,0,0.24)]', props.class)">
    <slot />
  </div>
</template>
