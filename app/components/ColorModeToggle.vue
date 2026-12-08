<script setup lang="ts">
const { isDark, toggle } = useColorModeToggle()
</script>

<template>
  <!-- The stored preference is only known in the browser, so the server renders an empty slot of the same size. -->
  <ClientOnly>
    <UButton
      :icon="isDark ? 'i-lucide-moon' : 'i-lucide-sun'"
      :aria-label="isDark ? 'Switch to light mode' : 'Switch to dark mode'"
      color="neutral"
      variant="ghost"
      size="sm"
      @click="toggle"
    />
    <template #fallback>
      <div class="size-7" />
    </template>
  </ClientOnly>
</template>
