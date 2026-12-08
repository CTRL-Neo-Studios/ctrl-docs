<script setup lang="ts">
import { Fragment } from 'vue'
import type { FunctionalComponent, VNode } from 'vue'

// `::code-steps`: guide steps beside a panel holding the project as it stands at the step being read.
// Each `:::code-step` ends with a `::::step-files` block listing only the files it creates or changes (complete files);
// files carry forward, and a file's changed lines come from diffing it against its previous version.
// From `lg` the panel is sticky beside the steps; below that, each step shows its own panel.
const slots = defineSlots<{ default?: () => VNode[] }>()

const flat = (nodes: VNode[] = []): VNode[] =>
  nodes.flatMap(n => n.type === Fragment && Array.isArray(n.children) ? flat(n.children as VNode[]) : [n])
// MDC marks the components it renders with their Markdown name (`tag`); the lazy global wrapper hides anything else.
const isStepFiles = (n: VNode) => (n.type as { tag?: string }).tag === 'step-files'
const slotOf = (n: VNode) => (n.children as { default?: () => VNode[] } | null)?.default?.() ?? []

// Read on first render and kept: the slot content comes from the page's Markdown and doesn't change while this is mounted.
const steps = computed(() => {
  const project = new Map<string, VNode>()
  return flat(slots.default?.()).filter(n => typeof n.type === 'object').map((step) => {
    const nodes = flat(slotOf(step))
    const own = nodes.filter(isStepFiles).flatMap(n => flat(slotOf(n))).filter(n => n.props?.filename)
    const status = new Map<string, number[] | undefined>()
    for (const n of own) {
      const path = n.props!.filename as string
      const before = project.get(path)
      status.set(path, before && changedLines(before.props?.code ?? '', n.props!.code ?? ''))
      project.set(path, n)
    }
    return {
      content: nodes.filter(n => !isStepFiles(n)),
      main: own[0]?.props!.filename as string | undefined,
      files: [...project].map(([path, vnode]): StepFile => {
        const changed = status.get(path)
        return { path, vnode, changed: changed ?? [], status: !status.has(path) ? undefined : changed ? 'changed' : 'new' }
      }),
    }
  })
})

const VNodes: FunctionalComponent<{ nodes: VNode[] }> = props => props.nodes

// The step whose top has passed 40% of the viewport is the one being read.
const active = ref(0)
const stepEls = useTemplateRef<HTMLElement[]>('stepEls')
let observer: IntersectionObserver | undefined
onMounted(() => {
  observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) active.value = Number((entry.target as HTMLElement).dataset.step)
    }
  }, { rootMargin: '-40% 0px -60% 0px' })
  stepEls.value?.forEach(el => observer!.observe(el))
})
onBeforeUnmount(() => observer?.disconnect())

// Steps without files keep showing the last main file.
const main = computed(() => steps.value.slice(0, active.value + 1).findLast(s => s.main)?.main)
</script>

<template>
  <div class="code-steps my-10 lg:grid lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] lg:gap-10">
    <ol class="lg:pb-[50svh]">
      <li
        v-for="(step, i) in steps"
        :key="i"
        ref="stepEls"
        :data-step="i"
        class="border-s-2 ps-5 pb-12 transition-colors duration-300"
        :class="i === active ? 'border-primary' : 'border-default'"
      >
        <span
          class="font-display text-xs transition-colors duration-300"
          :class="i === active ? 'text-primary' : 'text-dimmed'"
        >{{ indexLabel(i + 1) }}/{{ indexLabel(steps.length) }}</span>
        <div class="[&>h3:first-child]:mt-2">
          <VNodes :nodes="step.content" />
        </div>
        <CodeStepsPanel
          v-if="step.main"
          :files="step.files"
          :initial="step.main"
          class="mt-6 lg:hidden"
        />
      </li>
    </ol>

    <div class="hidden lg:block">
      <CodeStepsPanel
        v-if="steps[active]"
        :files="steps[active].files"
        :initial="main"
        class="sticky top-6 h-[calc(100svh-3rem)]"
      />
    </div>
  </div>
</template>
