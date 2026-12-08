<script setup lang="ts">
import type { ContentNavigationItem } from '@nuxt/content'
import type { ContentTocLink } from '@nuxt/ui'

const props = defineProps<{ toc: ContentTocLink[] }>()

const route = useRoute()
const appConfig = useAppConfig()
const { libraries, library } = useLibraries()

const switcherItems = computed(() => libraries.value.map(l => ({
  label: l.title,
  description: `${l.language} · ${l.pages.length} pages`,
  index: l.index,
  to: l.pages[0]?.path,
  active: l.path === library.value?.path,
})))

// Top-level pages form unlabelled groups; each folder becomes a labelled group of its pages.
const groups = computed(() => {
  const result: { title?: string, pages: ContentNavigationItem[] }[] = []
  for (const child of library.value?.item.children ?? []) {
    const last = result.at(-1)
    if (child.children?.length) result.push({ title: child.title, pages: flattenNavigation(child.children) })
    else if (last && !last.title) last.pages.push(child)
    else result.push({ pages: [child] })
  }
  return result
})

const number = (path: string) => indexLabel((library.value?.pages.findIndex(p => p.path === path) ?? 0) + 1)

// Sections of the current page, one level deep: the rail is for orientation, the page has the detail.
const sections = computed(() => props.toc.map(({ children: _, ...link }) => link))

// Long libraries scroll inside the rail: bring the current page into view when it isn't (only the list scrolls, never the window).
const list = useTemplateRef('list')
function revealCurrent() {
  const link = list.value?.querySelector<HTMLElement>('[aria-current="page"]')
  if (!list.value || !link) return
  const { scrollTop, clientHeight } = list.value
  if (link.offsetTop < scrollTop || link.offsetTop + link.offsetHeight > scrollTop + clientHeight) {
    list.value.scrollTop = link.offsetTop - clientHeight / 2
  }
}
onMounted(revealCurrent)
watch(() => route.path, () => nextTick(revealCurrent))
</script>

<template>
  <div class="flex h-full flex-col">
    <div class="flex h-14 shrink-0 items-center justify-between border-b border-default ps-5 pe-3">
      <NuxtLink
        to="/"
        class="font-display text-sm uppercase tracking-widest text-highlighted"
      >
        CTRL Docs
      </NuxtLink>
      <UColorModeButton size="sm" />
    </div>

    <div class="shrink-0 border-b border-default p-3">
      <UContentSearchButton
        :collapsed="false"
        variant="ghost"
        class="w-full"
      />
    </div>

    <UDropdownMenu
      v-if="library"
      :items="switcherItems"
      :content="{ align: 'start', sideOffset: 0 }"
      :ui="{ content: 'w-(--reka-dropdown-menu-trigger-width)' }"
    >
      <button
        type="button"
        class="flex w-full shrink-0 items-start gap-4 border-b border-default px-5 py-4 text-start hover:bg-elevated/50"
      >
        <span class="font-display text-3xl leading-none text-primary">{{ library.index }}</span>
        <span class="min-w-0 flex-1">
          <span class="block truncate font-semibold text-highlighted">{{ library.title }}</span>
          <span class="block font-display text-[11px] uppercase tracking-widest text-muted">
            {{ library.language }} · {{ library.pages.length }} pages
          </span>
        </span>
        <UIcon
          name="i-lucide-chevrons-up-down"
          class="mt-0.5 size-4 shrink-0 text-dimmed"
        />
      </button>

      <template #item-leading="{ item }">
        <span class="font-display text-sm text-dimmed">{{ item.index }}</span>
      </template>
    </UDropdownMenu>

    <nav
      ref="list"
      class="relative min-h-0 flex-1 overflow-y-auto px-3 py-5"
    >
      <div
        v-for="(group, i) in groups"
        :key="group.title ?? i"
        class="mb-6 last:mb-0"
      >
        <p
          v-if="group.title"
          class="mb-1.5 px-2 font-display text-[11px] uppercase tracking-widest text-dimmed"
        >
          {{ group.title }}
        </p>
        <ul>
          <li
            v-for="page in group.pages"
            :key="page.path"
          >
            <NuxtLink
              :to="page.path"
              class="flex gap-3 px-2 py-1 text-sm"
              :class="page.path === route.path ? 'bg-elevated text-highlighted' : 'text-muted hover:text-default'"
            >
              <span
                class="w-5 shrink-0 pt-px font-display text-xs"
                :class="page.path === route.path ? 'text-primary' : 'text-dimmed'"
              >{{ number(page.path) }}</span>
              <span>{{ page.title }}</span>
            </NuxtLink>

            <ClientOnly v-if="page.path === route.path && sections.length">
              <UContentToc
                :links="sections"
                :open="true"
                :highlight="false"
                :ui="{
                  root: 'static mx-0 px-0 sm:mx-0 sm:px-0 bg-transparent backdrop-blur-none max-h-none overflow-visible',
                  container: 'p-0 sm:p-0 lg:p-0 border-0',
                  top: 'hidden',
                  trigger: 'hidden!',
                  content: 'lg:min-h-0',
                  list: 'ms-10 py-1 border-s border-default',
                  link: 'ps-3 py-0.5 text-xs',
                }"
              />
            </ClientOnly>
          </li>
        </ul>
      </div>
    </nav>

    <div class="flex h-12 shrink-0 items-center justify-between border-t border-default px-5 font-display text-[11px] uppercase tracking-widest text-dimmed">
      <span>CTRL Neo Studios</span>
      <ULink
        v-if="appConfig.github"
        :to="appConfig.github.url"
        target="_blank"
        class="hover:text-default"
      >
        GitHub ↗
      </ULink>
    </div>
  </div>
</template>
