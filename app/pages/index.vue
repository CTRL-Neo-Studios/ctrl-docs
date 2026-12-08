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
</script>

<template>
  <div class="mx-auto flex min-h-svh max-w-7xl flex-col px-5 sm:px-10">
    <section class="grid gap-10 pt-16 pb-14 sm:pt-24 lg:grid-cols-12 lg:pb-20">
      <div class="lg:col-span-7">
        <p class="font-display text-[11px] uppercase tracking-widest text-muted">
          CTRL Neo Studios / Documentation
        </p>
        <h1 class="mt-6 text-6xl font-bold tracking-tighter text-highlighted sm:text-8xl">
          Libraries<sup class="ms-2 align-super font-display text-xl font-normal tracking-normal text-primary sm:text-2xl">{{ indexLabel(libraries.length) }}</sup>
        </h1>
      </div>
      <div class="self-end lg:col-span-5">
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

    <div class="hidden grid-cols-[7rem_minmax(0,1fr)_10rem_7rem_1.5rem] gap-x-6 border-b border-default pb-2 font-display text-[11px] uppercase tracking-widest text-dimmed sm:grid">
      <span>No.</span>
      <span>Library</span>
      <span>Language</span>
      <span>Pages</span>
    </div>

    <ol>
      <li
        v-for="library in libraries"
        :key="library.path"
        class="border-b border-default"
      >
        <NuxtLink
          :to="library.pages[0]?.path"
          class="group grid grid-cols-[4rem_minmax(0,1fr)] items-baseline gap-x-6 py-6 sm:grid-cols-[7rem_minmax(0,1fr)_10rem_7rem_1.5rem] sm:py-8"
        >
          <span class="font-display text-4xl leading-none text-dimmed group-hover:text-primary sm:text-6xl">{{ library.index }}</span>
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
            class="hidden size-5 self-center text-dimmed group-hover:text-primary sm:block"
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
          class="hover:text-default"
        >
          GitHub ↗
        </ULink>
        <UColorModeButton size="sm" />
      </span>
    </div>
  </div>
</template>
