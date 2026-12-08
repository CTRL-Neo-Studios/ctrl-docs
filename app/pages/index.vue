<script setup lang="ts">
const site = useSiteConfig()
const appConfig = useAppConfig()
const { libraries } = useLibraries()
const description = appConfig.seo.description

useSeo({ title: 'Libraries', description, type: 'website' })
defineOgImage('Landing', {
  title: formatOgTitle(site.name),
  description: formatOgDescription(site.name, description),
})

// The shader engine is a large download for a decoration: ask for it only once the page is up and the browser is idle.
const idle = ref(false)
onNuxtReady(() => {
  idle.value = true
})
</script>

<template>
  <div class="flex min-h-svh flex-col">
    <!-- Flavour only: sits in what used to be empty top padding, never behind text.
         It has no border of its own, so without WebGPU it is simply that padding again. -->
    <div
      aria-hidden="true"
      class="h-16 shrink-0 sm:h-24"
    >
      <LazyDitherField v-if="idle" />
    </div>

    <div class="mx-auto flex w-full max-w-7xl flex-1 flex-col px-5 sm:px-10">
      <section class="grid gap-10 pt-12 pb-14 sm:pt-16 lg:grid-cols-12 lg:pb-16">
        <div class="lg:col-span-7">
          <p class="rise font-display text-[11px] uppercase tracking-widest text-muted">
            CTRL Neo Studios / Documentation
          </p>
          <h1
            class="rise mt-6 text-6xl font-bold tracking-tighter text-highlighted sm:text-8xl"
            style="--i: 1"
          >
            Libraries<sup class="ms-2 align-super font-display text-xl font-normal tracking-normal text-primary sm:text-2xl">{{ indexLabel(libraries.length) }}</sup>
          </h1>
        </div>
        <div
          class="rise self-end lg:col-span-5"
          style="--i: 2"
        >
          <p class="text-lg text-pretty text-muted">
            {{ description }}
          </p>
          <UContentSearchButton
            :collapsed="false"
            label="Search all libraries"
            size="xl"
            class="mt-6 w-full"
          />
        </div>
      </section>

      <div
        class="rise hidden grid-cols-[6rem_3rem_minmax(0,1fr)_8rem_6rem_1.5rem] gap-x-6 border-b border-default pb-2 font-display text-[11px] uppercase tracking-widest text-dimmed sm:grid"
        style="--i: 3"
      >
        <span>No.</span>
        <span class="col-span-2">Library</span>
        <span>Language</span>
        <span>Pages</span>
      </div>

      <ol>
        <li
          v-for="(library, i) in libraries"
          :key="library.path"
          class="rise border-b border-default"
          :style="{ '--i': 4 + i }"
        >
          <NuxtLink
            :to="library.pages[0]?.path"
            class="group grid grid-cols-[4rem_minmax(0,1fr)] items-baseline gap-x-6 py-6 sm:grid-cols-[6rem_3rem_minmax(0,1fr)_8rem_6rem_1.5rem] sm:py-8"
          >
            <!-- Number and mark: stacked in the first column on small screens, a column each from `sm` up. -->
            <span class="flex flex-col items-start gap-4 sm:contents">
              <span class="font-display text-4xl leading-none text-dimmed transition-colors group-hover:text-primary sm:text-6xl">{{ library.index }}</span>
              <Micro
                :name="library.glyph"
                class="size-9 text-muted transition-colors group-hover:text-primary sm:size-12 sm:self-center"
              />
            </span>
            <span class="min-w-0">
              <span class="block text-xl font-semibold text-highlighted sm:text-2xl">{{ library.title }}</span>
              <span class="mt-1 block text-pretty text-muted">{{ library.tagline }}</span>
              <span class="mt-3 block font-display text-[11px] uppercase tracking-widest text-dimmed sm:hidden">
                {{ library.language }} · {{ library.pages.length }} pages
              </span>
            </span>
            <span class="hidden font-display text-sm uppercase text-default sm:block">{{ library.language }}</span>
            <span class="hidden font-display text-sm text-default sm:block">{{ indexLabel(library.pages.length) }}</span>
            <UIcon
              name="i-lucide-arrow-right"
              class="hidden size-5 self-center text-dimmed transition group-hover:translate-x-1 group-hover:text-primary sm:block"
            />
          </NuxtLink>
        </li>
      </ol>

      <div class="mt-auto flex items-center justify-between gap-6 pt-20 pb-6 font-display text-[11px] uppercase tracking-widest text-dimmed">
        <span>© {{ new Date().getFullYear() }} CTRL Neo Studios</span>
        <span class="flex items-center gap-4">
          <ULink
            v-if="appConfig.github"
            :to="appConfig.github.url"
            target="_blank"
            class="transition-colors hover:text-default"
          >
            GitHub ↗
          </ULink>
          <ColorModeToggle />
        </span>
      </div>
    </div>
  </div>
</template>
