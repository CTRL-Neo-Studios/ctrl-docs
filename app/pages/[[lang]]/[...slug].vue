<script setup lang="ts">
import type { ContentNavigationItem } from '@nuxt/content'
import type { ContentTocLink } from '@nuxt/ui'
import { findPageHeadline } from '@nuxt/content/utils'

// Replaces Docus's docs page (same file path, so this one wins).
definePageMeta({ layout: 'docs' })

const route = useRoute()
const appConfig = useAppConfig()
const navigation = inject<Ref<ContentNavigationItem[]>>('navigation')
const { library, pageNumber } = useLibraries()

const { data: page } = await useAsyncData(route.path, () => queryCollection('docs').path(route.path).first())
if (!page.value) {
  throw createError({ statusCode: 404, statusMessage: 'Page not found', fatal: true })
}

const title = page.value.seo?.title || page.value.title
const description = page.value.seo?.description || page.value.description

// Folder the page sits in, when it isn't directly under the library.
const section = computed(() => {
  const headline = findPageHeadline(navigation?.value, route.path)
  return headline === library.value?.title ? undefined : headline
})

const prev = computed(() => library.value?.pages[pageNumber.value - 2])
const next = computed(() => library.value?.pages[pageNumber.value])

const editLink = computed(() => appConfig.github
  ? `${appConfig.github.url}/edit/${appConfig.github.branch}/content/${page.value?.stem}.${page.value?.extension}`
  : undefined)

inject<Ref<ContentTocLink[]>>('toc')!.value = page.value.body?.toc?.links ?? []

useSeo({
  title,
  description,
  type: 'article',
  breadcrumbs: computed(() => findPageBreadcrumbs(navigation?.value, route.path)),
})

defineOgImage('Docs', {
  headline: section.value ?? library.value?.title,
  title: formatOgTitle(title),
  description: formatOgDescription(title, description),
})
</script>

<template>
  <article
    v-if="page && library"
    class="mx-auto max-w-3xl px-5 sm:px-8 lg:px-12"
  >
    <div class="pt-10 pb-10 lg:pt-16">
      <p class="font-display text-[11px] uppercase tracking-widest text-muted">
        {{ library.index }} {{ library.title }}<template v-if="section">
          / {{ section }}
        </template>
      </p>

      <div class="mt-6 flex items-end justify-between gap-6">
        <h1 class="text-4xl font-bold tracking-tight text-balance text-highlighted sm:text-5xl">
          {{ page.title }}
        </h1>
        <p class="shrink-0 font-display text-3xl leading-none text-dimmed sm:text-5xl">
          {{ indexLabel(pageNumber) }}<span class="text-base sm:text-lg">/{{ indexLabel(library.pages.length) }}</span>
        </p>
      </div>

      <p
        v-if="page.description"
        class="mt-5 text-lg text-pretty text-muted"
      >
        {{ page.description }}
      </p>

      <dl class="mt-10 grid grid-cols-2 gap-px border border-default bg-(--ui-border) sm:grid-cols-4">
        <div class="bg-default px-3 py-2.5">
          <dt class="font-display text-[11px] uppercase tracking-widest text-dimmed">
            Language
          </dt>
          <dd class="mt-1 text-sm text-highlighted">
            {{ library.language }}
          </dd>
        </div>
        <div class="bg-default px-3 py-2.5">
          <dt class="font-display text-[11px] uppercase tracking-widest text-dimmed">
            Source
          </dt>
          <dd class="mt-1 text-sm">
            <ULink
              :to="library.repo"
              target="_blank"
              class="text-highlighted hover:text-primary"
            >
              Repository ↗
            </ULink>
          </dd>
        </div>
        <div class="bg-default px-3 py-2.5">
          <dt class="font-display text-[11px] uppercase tracking-widest text-dimmed">
            Page
          </dt>
          <dd class="mt-1 text-sm">
            <ULink
              v-if="editLink"
              :to="editLink"
              target="_blank"
              class="text-highlighted hover:text-primary"
            >
              Edit ↗
            </ULink>
          </dd>
        </div>
        <div class="bg-default px-3 py-2.5">
          <dt class="font-display text-[11px] uppercase tracking-widest text-dimmed">
            Copy
          </dt>
          <dd class="mt-0.5 -ms-1">
            <LazyDocsPageHeaderLinks hydrate-on-idle />
          </dd>
        </div>
      </dl>
    </div>

    <ContentRenderer :value="page" />

    <nav class="mt-20 mb-16 grid gap-px border border-default bg-(--ui-border) sm:grid-cols-2">
      <NuxtLink
        v-if="prev"
        :to="prev.path"
        class="bg-default p-5 hover:bg-elevated/50"
      >
        <span class="font-display text-[11px] uppercase tracking-widest text-dimmed">← Prev {{ indexLabel(pageNumber - 1) }}</span>
        <span class="mt-1 block font-semibold text-highlighted">{{ prev.title }}</span>
      </NuxtLink>
      <NuxtLink
        v-if="next"
        :to="next.path"
        class="bg-default p-5 text-end hover:bg-elevated/50 sm:col-start-2"
      >
        <span class="font-display text-[11px] uppercase tracking-widest text-dimmed">Next {{ indexLabel(pageNumber + 1) }} →</span>
        <span class="mt-1 block font-semibold text-highlighted">{{ next.title }}</span>
      </NuxtLink>
    </nav>
  </article>
</template>
