<script setup lang="ts">
import type { ContentTocLink } from '@nuxt/ui'

// Small screens: the rail lives in a bottom drawer, opened from a bar at thumb height.
defineProps<{ toc: ContentTocLink[] }>()

const route = useRoute()
const { library, pageNumber } = useLibraries()
const current = computed(() => library.value?.pages[pageNumber.value - 1])

const open = ref(false)
watch(() => route.path, () => {
  open.value = false
})
</script>

<template>
  <div class="fixed inset-x-0 bottom-0 z-40 flex h-14 border-t border-default bg-default">
    <UDrawer
      v-model:open="open"
      :handle="false"
      :ui="{ content: 'h-[85svh] p-0', body: 'p-0' }"
    >
      <button
        type="button"
        class="flex min-w-0 flex-1 items-center gap-3 px-5 text-start"
      >
        <span class="flex shrink-0 font-display text-xs text-primary">
          <RollText
            :value="indexLabel(pageNumber)"
            class="inline-block"
          />/{{ indexLabel(library?.pages.length ?? 0) }}
        </span>
        <RollText
          :value="current?.title ?? ''"
          class="block min-w-0 text-sm text-highlighted"
        />
        <UIcon
          name="i-lucide-chevron-up"
          class="ms-auto size-4 shrink-0 text-dimmed transition-transform"
          :class="{ 'rotate-180': open }"
        />
      </button>

      <template #content>
        <DocsRail :toc="toc" />
      </template>
    </UDrawer>

    <UContentSearchButton
      class="shrink-0 border-s border-default px-5"
      variant="ghost"
    />
    <AskAiButton
      icon-only
      class="shrink-0 border-s border-default px-5"
    />
  </div>
</template>
