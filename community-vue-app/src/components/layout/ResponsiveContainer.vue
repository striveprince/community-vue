<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(defineProps<{
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full'
  padding?: 'none' | 'sm' | 'md' | 'lg'
  maxWidth?: boolean
}>(), {
  size: 'lg',
  padding: 'md',
  maxWidth: true
})

const containerClasses = computed(() => [
  'w-full',
  'mx-auto',
  {
    'max-w-screen-sm': props.size === 'sm',
    'max-w-screen-md': props.size === 'md',
    'max-w-screen-lg': props.size === 'lg',
    'max-w-screen-xl': props.size === 'xl',
    'max-w-none': !props.maxWidth
  },
  {
    'p-0': props.padding === 'none',
    'p-4': props.padding === 'sm',
    'p-6': props.padding === 'md',
    'p-8': props.padding === 'lg'
  }
])
</script>

<template>
  <div :class="containerClasses">
    <slot />
  </div>
</template>

<style scoped>
/* 响应式断点 */
@media (max-width: 640px) {
  .responsive-container {
    padding-left: 1rem;
    padding-right: 1rem;
  }
}

@media (max-width: 768px) {
  .responsive-container {
    padding-left: 1.5rem;
    padding-right: 1.5rem;
  }
}

@media (max-width: 1024px) {
  .responsive-container {
    padding-left: 2rem;
    padding-right: 2rem;
  }
}
</style>