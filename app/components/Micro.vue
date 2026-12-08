<script setup lang="ts">
// A micrographic from public/micro, drawn in the current text colour.
// The file is used as a mask, so its own colours don't matter and it follows the theme.
defineProps<{ name: string }>()
</script>

<template>
  <span
    aria-hidden="true"
    class="inline-block bg-current"
    :style="{ mask: `url(/micro/${name}.svg) center / contain no-repeat` }"
  />
</template>
