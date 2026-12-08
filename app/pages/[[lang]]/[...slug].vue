<script setup lang="ts">
import type { ContentNavigationItem } from '@nuxt/content'
import { findPageHeadline } from '@nuxt/content/utils'

// Replaces Docus's docs page (same file path, so this one wins).
definePageMeta({ layout: 'docs' })

const route = useRoute()
const appConfig = useAppConfig()
const navigation = inject<Ref<ContentNavigationItem[]>>('navigation')
const libraries = useLibraries()

// Everything below is read once, for this page's own address. While the page fades out
// the route already points at the next one, and a leaving page must not start showing its numbers.
const path = route.path
const library = libraries.library.value
const pageNumber = libraries.pageNumber.value

const { data: page } = await useDocPage(path)
if (!page.value || !library) {
  throw createError({ statusCode: 404, statusMessage: 'Page not found', fatal: true })
}

const title = page.value.seo?.title || page.value.title
const description = page.value.seo?.description || page.value.description

// Folder the page sits in, when it isn't directly under the library.
const headline = findPageHeadline(navigation?.value, path)
const section = headline === library.title ? undefined : headline

const prev = library.pages[pageNumber - 2]
const next = library.pages[pageNumber]

const editLink = appConfig.github
  ? `${appConfig.github.url}/edit/${appConfig.github.branch}/content/${page.value.stem}.${page.value.extension}`
  : undefined

// Pages with `::code-steps` (the guides) get a wide article: the steps keep the reading
// column and their file panel takes the space to its right. Everything else stays at reading width.
const wide = (page.value.body as { value?: unknown[][] }).value?.some(node => node[0] === 'code-steps')

useSeo({
  title,
  description,
  type: 'article',
  breadcrumbs: findPageBreadcrumbs(navigation?.value, path),
})

defineOgImage('Docs', {
  headline: section ?? library.title,
  title: formatOgTitle(title),
  description: formatOgDescription(title, description),
})
</script>

<template>
  <article
    v-if="page && library"
    class="mx-auto px-5 sm:px-8 lg:px-12"
    :class="wide ? 'max-w-6xl' : 'max-w-3xl'"
  >
    <!-- The header arrives in reading order: label, title, description, spec row, then the body (--i sets the stagger). -->
    <div
      class="pt-10 pb-10 lg:pt-16"
      :class="wide && 'max-w-2xl'"
    >
      <p class="rise font-display text-[11px] uppercase tracking-widest text-muted">
        {{ library.index }} {{ library.title }}<template v-if="section">
          / {{ section }}
        </template>
      </p>

      <div
        class="rise mt-6 flex items-end justify-between gap-6"
        style="--i: 1"
      >
        <h1 class="text-4xl font-bold tracking-tight text-balance text-highlighted sm:text-5xl">
          {{ page.title }}
        </h1>
        <p class="shrink-0 font-display text-3xl leading-none text-dimmed sm:text-5xl">
          {{ indexLabel(pageNumber) }}<span class="text-base sm:text-lg">/{{ indexLabel(library.pages.length) }}</span>
        </p>
      </div>

      <p
        v-if="page.description"
        class="rise mt-5 text-lg text-pretty text-muted"
        style="--i: 2"
      >
        {{ page.description }}
      </p>

      <dl
        class="rise mt-10 grid grid-cols-2 gap-px border border-default bg-(--ui-border) sm:grid-cols-4"
        style="--i: 3"
      >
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
              class="text-highlighted transition-colors hover:text-primary"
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
              class="text-highlighted transition-colors hover:text-primary"
            >
              Edit ↗
            </ULink>
          </dd>
        </div>
        <div class="bg-default px-3 py-2.5">
          <dt class="font-display text-[11px] uppercase tracking-widest text-dimmed">
            Markdown
          </dt>
          <dd class="mt-1">
            <DocsPageActions />
          </dd>
        </div>
      </dl>
    </div>

    <div
      class="rise"
      :class="wide && '[&>*>*:not(.code-steps)]:max-w-2xl'"
      style="--i: 4"
    >
      <ContentRenderer :value="page" />
    </div>

    <nav
      class="mt-20 mb-16 grid gap-px border border-default bg-(--ui-border) sm:grid-cols-2"
      :class="wide && 'max-w-2xl'"
    >
      <NuxtLink
        v-if="prev"
        :to="prev.path"
        class="group bg-default p-5 transition-colors hover:bg-elevated/50"
      >
        <span class="font-display text-[11px] uppercase tracking-widest text-dimmed transition-colors group-hover:text-primary">← Prev {{ indexLabel(pageNumber - 1) }}</span>
        <span class="mt-1 block font-semibold text-highlighted">{{ prev.title }}</span>
      </NuxtLink>
      <NuxtLink
        v-if="next"
        :to="next.path"
        class="group bg-default p-5 text-end transition-colors hover:bg-elevated/50 sm:col-start-2"
      >
        <span class="font-display text-[11px] uppercase tracking-widest text-dimmed transition-colors group-hover:text-primary">Next {{ indexLabel(pageNumber + 1) }} →</span>
        <span class="mt-1 block font-semibold text-highlighted">{{ next.title }}</span>
      </NuxtLink>
    </nav>
  </article>
</template>
