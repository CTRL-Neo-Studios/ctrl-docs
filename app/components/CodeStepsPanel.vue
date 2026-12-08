<script setup lang="ts">
// The file panel of `::code-steps`: the project's tree beside the selected file, with the
// step's changes marked. Selection follows `initial` (the step's main file) and the reader's clicks.
const props = defineProps<{ files: StepFile[], initial?: string }>()

// A new step (new `files`) opens its main file; the reader's clicks hold until then.
const selected = ref(props.initial ?? props.files[0]?.path)
watch(() => props.files, (files) => {
  const has = (path?: string) => !!path && files.some(f => f.path === path)
  selected.value = has(props.initial) ? props.initial : has(selected.value) ? selected.value : files[0]?.path
})

const file = computed(() => props.files.find(f => f.path === selected.value))
const rows = computed(() => fileRows(props.files))

// Keyed by content, so the code fades in when the shown file changes and stays put otherwise.
const contentKey = computed(() => `${file.value?.path}\n${file.value?.vnode.props?.code}`)

// Mark the changed lines and bring the first into view, and keep the selected file visible in the tree.
// Only the panel's own areas scroll, never the page.
const tree = useTemplateRef('tree')
const scroller = useTemplateRef('scroller')
const reducedMotion = useReducedMotion()
function markChanges() {
  const el = scroller.value
  if (!el || !file.value) return
  const behavior = reducedMotion.value ? 'instant' : 'smooth'
  const changed = new Set(file.value.changed)
  const lines = el.querySelectorAll<HTMLElement>('.line')
  lines.forEach((line, i) => line.classList.toggle('changed', changed.has(i)))
  const first = lines[file.value.changed[0] ?? -1]
  el.scrollTo({ top: first ? first.offsetTop - 64 : 0, behavior })

  const list = tree.value
  const row = list?.querySelector<HTMLElement>('[aria-current]')
  if (list && row && (row.offsetTop < list.scrollTop || row.offsetTop + row.offsetHeight > list.scrollTop + list.clientHeight)) {
    list.scrollTo({ top: row.offsetTop - list.clientHeight / 2, behavior })
  }
}
onMounted(markChanges)
watch(file, () => nextTick(markChanges), { flush: 'post' })
</script>

<template>
  <div class="flex flex-col border border-default bg-default">
    <div class="grid min-h-0 flex-1 grid-cols-1 grid-rows-[auto_minmax(0,1fr)] 2xl:grid-cols-[11rem_minmax(0,1fr)] 2xl:grid-rows-1">
      <ul
        ref="tree"
        aria-label="Project files"
        class="relative max-h-40 overflow-y-auto border-b border-default py-2 lg:max-h-[30svh] 2xl:max-h-none 2xl:border-e 2xl:border-b-0"
      >
        <li
          v-for="row in rows"
          :key="row.key"
        >
          <button
            v-if="row.file"
            type="button"
            class="flex w-full items-center gap-2 py-1 pe-3 text-start font-mono text-xs transition-colors"
            :class="row.file.path === selected ? 'bg-elevated text-highlighted shadow-[inset_2px_0_var(--ui-primary)]' : 'text-muted hover:text-highlighted'"
            :style="{ paddingInlineStart: `${0.75 + row.depth * 0.75}rem` }"
            :aria-current="row.file.path === selected ? 'true' : undefined"
            @click="selected = row.file.path"
          >
            <span class="truncate">{{ row.name }}</span>
            <span
              v-if="row.file.status"
              class="ms-auto font-display text-[10px] uppercase tracking-widest text-primary"
            >{{ row.file.status === 'new' ? 'New' : 'Edit' }}</span>
          </button>
          <span
            v-else
            class="block truncate py-1 pe-3 font-mono text-xs text-dimmed"
            :style="{ paddingInlineStart: `${0.75 + row.depth * 0.75}rem` }"
          >{{ row.name }}/</span>
        </li>
      </ul>

      <div class="flex min-h-0 flex-col">
        <p class="flex h-9 shrink-0 items-center gap-3 border-b border-default bg-elevated/40 px-4 font-mono text-xs text-highlighted">
          <span class="truncate">{{ file?.path }}</span>
          <span
            v-if="file?.changed.length"
            class="ms-auto shrink-0 font-display text-[10px] uppercase tracking-widest text-primary"
          >{{ file.changed.length }} {{ file.changed.length === 1 ? 'line' : 'lines' }} changed</span>
        </p>
        <div
          ref="scroller"
          class="relative max-h-[28rem] min-h-0 flex-1 overflow-auto bg-muted lg:max-h-none"
        >
          <div
            v-if="file"
            :key="contentKey"
            class="fade"
          >
            <component
              :is="file.vnode"
              hide-header
              :ui="{ root: 'my-0', base: 'border-0 bg-transparent text-[13px]/6 whitespace-pre wrap-normal' }"
            />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
