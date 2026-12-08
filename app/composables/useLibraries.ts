import type { ContentNavigationItem } from '@nuxt/content'

/** Two-digit index label (`7` → `07`), the numbering used for libraries and pages. */
export const indexLabel = (n: number) => String(n).padStart(2, '0')

/**
 * Libraries are the top-level content folders, in navigation order.
 * Their metadata (`tagline`, `language`, `repo`) comes from each folder's `.navigation.yml`.
 * A library's mark is the micrographic named after its folder: `public/micro/<folder>.svg`.
 */
export function useLibraries() {
  const navigation = inject<Ref<ContentNavigationItem[] | undefined>>('navigation')
  const route = useRoute()

  const libraries = computed(() => (navigation?.value ?? []).map((item, i) => ({
    item,
    path: item.path,
    title: item.title,
    tagline: item.tagline as string,
    language: item.language as string,
    repo: item.repo as string,
    index: indexLabel(i + 1),
    glyph: item.path.slice(1),
    pages: flattenNavigation(item.children),
  })))

  const library = computed(() => libraries.value.find(l => route.path.startsWith(`${l.path}/`)))

  /** 1-based position of the current page within its library, 0 outside the docs. */
  const pageNumber = computed(() => (library.value?.pages.findIndex(p => p.path === route.path) ?? -1) + 1)

  return { libraries, library, pageNumber }
}
