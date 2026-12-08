<script setup lang="ts">
import type { ContentTocLink } from '@nuxt/ui'

// The page writes its table of contents here; the rail shows it under the current page.
const toc = ref<ContentTocLink[]>([])
provide('toc', toc)
</script>

<template>
  <div class="lg:grid lg:grid-cols-[18rem_minmax(0,1fr)]">
    <aside class="hidden lg:block sticky top-0 h-svh border-e border-default">
      <DocsRail :toc="toc" />
    </aside>

    <main class="min-w-0 pb-14 lg:pb-0">
      <slot />
    </main>
  </div>

  <DocsDock
    :toc="toc"
    class="lg:hidden"
  />
</template>
