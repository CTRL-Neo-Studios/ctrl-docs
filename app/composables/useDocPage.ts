/**
 * A docs page by path. The docs layout (for the rail's section list) and the page itself
 * both call this, and share one request and one payload entry per path.
 */
export function useDocPage(path: MaybeRefOrGetter<string>) {
  return useAsyncData(() => toValue(path), () => queryCollection('docs').path(toValue(path)).first(), { dedupe: 'defer' })
}
