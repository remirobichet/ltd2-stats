<script setup>
import { cn } from '~/lib/utils';

const model = defineModel({ type: String, default: '' });

const props = defineProps({
  class: {
    type: String,
    default: '',
  },
  placeholder: {
    type: String,
    default: '',
  },
  disabled: {
    type: Boolean,
    default: false,
  },
  type: {
    type: String,
    default: 'text',
  },
});
</script>

<template>
  <input
    v-model="model"
    :type="props.type"
    :placeholder="props.placeholder"
    :disabled="props.disabled"
    :class="cn('h-12 w-full rounded-xl border border-white/10 bg-white/5 px-4 text-base text-text outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/30 disabled:opacity-60', props.class)"
  >
</template>
