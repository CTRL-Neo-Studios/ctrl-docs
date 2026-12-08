<script setup lang="ts">
const route = useRoute()
const { library } = useLibraries()

// Path of the docs page on screen. It keeps its last value while this layout leaves for
// a non-docs route, so no page is requested for an address that has none.
const path = ref(route.path)
watch(() => route.path, (next) => {
  if (library.value) path.value = next
})

// Sections of that page, for the rail. Empty until the page has loaded.
const { data: page } = useDocPage(path)
const toc = computed(() => (page.value?.path === route.path && page.value.body?.toc?.links) || [])
</script>

<template>
  <div>
    <!-- This single root element is what the layout transition fades. -->
    <div class="lg:grid lg:grid-cols-[18rem_minmax(0,1fr)]">
      <aside class="fade hidden lg:block sticky top-0 h-svh border-e border-default">
        <DocsRail :toc="toc" />
      </aside>

      <main class="min-w-0 pb-14 lg:pb-0">
        <slot />
      </main>
    </div>

    <DocsDock
      :toc="toc"
      class="rise lg:hidden"
    />
  </div>
</template>
