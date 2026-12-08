<script setup lang="ts">
import type { ContentNavigationItem } from '@nuxt/content'
import type { ContentTocLink } from '@nuxt/ui'

const props = defineProps<{ toc: ContentTocLink[] }>()

const route = useRoute()
const appConfig = useAppConfig()
const { libraries, library } = useLibraries()

// The rail is on the page twice (side column and mobile drawer): each copy moves its own active marker.
const id = useId()

const switcherItems = computed(() => libraries.value.map(l => ({
  label: l.title,
  description: `${l.language} · ${l.pages.length} pages`,
  index: l.index,
  glyph: l.glyph,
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
const list = useTemplateRef<{ $el: HTMLElement }>('list')
function revealCurrent(behavior: ScrollBehavior) {
  const el = list.value?.$el
  const link = el?.querySelector<HTMLElement>('[aria-current="page"]')
  if (!el || !link) return
  if (link.offsetTop < el.scrollTop || link.offsetTop + link.offsetHeight > el.scrollTop + el.clientHeight) {
    el.scrollTo({ top: link.offsetTop - el.clientHeight / 2, behavior })
  }
}
onMounted(() => revealCurrent('instant'))

// After a page change the marker slides first and the list scrolls once it has arrived
// (its @layout-animation-complete below), so the two never pull against each other.
// With reduced motion the marker doesn't slide, so there is nothing to wait for.
const reducedMotion = useReducedMotion()
watch(() => route.path, () => {
  if (reducedMotion.value) nextTick(() => revealCurrent('instant'))
})
</script>

<template>
  <div class="flex h-full flex-col">
    <div class="flex h-14 shrink-0 items-center justify-between border-b border-default ps-5 pe-3">
      <NuxtLink
        to="/"
        class="font-display text-sm uppercase tracking-widest text-highlighted transition-colors hover:text-primary"
      >
        CTRL Docs
      </NuxtLink>
      <ColorModeToggle />
    </div>

    <div class="shrink-0 border-b border-default p-3">
      <UContentSearchButton
        :collapsed="false"
        variant="ghost"
        class="w-full"
      />
      <AskAiButton class="w-full" />
    </div>

    <UDropdownMenu
      v-if="library"
      :items="switcherItems"
      :content="{ align: 'start', sideOffset: 0 }"
      :ui="{ content: 'w-(--reka-dropdown-menu-trigger-width)' }"
    >
      <!-- Number and mark together identify the library; the name gets the full width below them. -->
      <button
        type="button"
        class="group w-full shrink-0 border-b border-default px-5 py-4 text-start transition-colors hover:bg-elevated/50"
      >
        <span class="flex items-center gap-3">
          <RollText
            :value="library.index"
            class="inline-block font-display text-3xl leading-none text-primary"
          />
          <Micro
            :key="library.glyph"
            :name="library.glyph"
            class="fade size-7 text-default"
          />
          <UIcon
            name="i-lucide-chevrons-up-down"
            class="ms-auto size-4 shrink-0 text-dimmed transition-colors group-hover:text-default"
          />
        </span>
        <RollText
          :value="library.title"
          class="mt-3 block font-semibold text-highlighted"
        />
        <RollText
          :value="`${library.language} · ${library.pages.length} pages`"
          class="block font-display text-[11px] uppercase tracking-widest text-muted"
        />
      </button>

      <template #item-leading="{ item }">
        <span class="font-display text-sm text-dimmed">{{ item.index }}</span>
      </template>

      <template #item-trailing="{ item }">
        <Micro
          :name="item.glyph"
          class="size-5 self-center text-dimmed"
        />
      </template>
    </UDropdownMenu>

    <!-- layout-scroll: the active marker is measured inside this scrolling list -->
    <Motion
      ref="list"
      as="nav"
      layout-scroll
      class="relative min-h-0 flex-1 overflow-y-auto px-3 py-5"
    >
      <LayoutGroup :id="id">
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
                class="relative flex gap-3 px-2 py-1 text-sm transition-colors"
                :class="page.path === route.path ? 'text-highlighted' : 'text-muted hover:text-default'"
              >
                <!-- One marker per rail, shared by layout id: it slides from the page you left to the page you opened. -->
                <Motion
                  v-if="page.path === route.path"
                  layout-id="active-page"
                  @layout-animation-complete="revealCurrent('smooth')"
                  class="absolute inset-0 border-s-2 border-primary bg-elevated"
                />
                <span
                  class="relative w-5 shrink-0 pt-px font-display text-xs transition-colors"
                  :class="page.path === route.path ? 'text-primary' : 'text-dimmed'"
                >{{ number(page.path) }}</span>
                <span class="relative">{{ page.title }}</span>
              </NuxtLink>

              <AnimatePresence :initial="false">
                <Motion
                  v-if="page.path === route.path && sections.length"
                  class="overflow-hidden"
                  :initial="{ height: 0, opacity: 0 }"
                  :animate="{ height: 'auto', opacity: 1 }"
                  :exit="{ height: 0, opacity: 0 }"
                >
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
                </Motion>
              </AnimatePresence>
            </li>
          </ul>
        </div>
      </LayoutGroup>
    </Motion>

    <div class="flex h-12 shrink-0 items-center justify-between border-t border-default px-5 font-display text-[11px] uppercase tracking-widest text-dimmed">
      <span>CTRL Neo Studios</span>
      <ULink
        v-if="appConfig.github"
        :to="appConfig.github.url"
        target="_blank"
        class="transition-colors hover:text-default"
      >
        GitHub ↗
      </ULink>
    </div>
  </div>
</template>
