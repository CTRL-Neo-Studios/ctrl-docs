<script setup lang="ts">
// The "Markdown" cell of a page's spec row: copy the page as Markdown, or hand it to another tool.
// The raw Markdown twin of every page and the MCP endpoint are served by Docus.
const route = useRoute()
const { origin } = useRequestURL()
const assistant = useAssistant()

const rawPath = computed(() => `/raw${route.path}.md`)
const rawUrl = computed(() => origin + rawPath.value)
const prompt = computed(() => encodeURIComponent(`Read ${rawUrl.value} so I can ask questions about it.`))

const copied = ref(false)
async function copy(text: string | Promise<string>) {
  await navigator.clipboard.writeText(await text)
  copied.value = true
  setTimeout(() => {
    copied.value = false
  }, 2000)
}

const items = computed(() => [
  [
    { label: 'Copy Markdown link', icon: 'i-lucide-link', onSelect: () => copy(rawUrl.value) },
    { label: 'View as Markdown', icon: 'i-simple-icons:markdown', to: rawPath.value, target: '_blank' },
    { label: 'Open in ChatGPT', icon: 'i-simple-icons:openai', to: `https://chatgpt.com/?hints=search&q=${prompt.value}`, target: '_blank' },
    { label: 'Open in Claude', icon: 'i-simple-icons:anthropic', to: `https://claude.ai/new?q=${prompt.value}`, target: '_blank' },
  ],
  [
    ...(assistant.isEnabled.value ? [{ label: 'Explain with AI', icon: 'i-lucide-sparkles', onSelect: () => assistant.open(`Explain the page ${route.path}`, true) }] : []),
    { label: 'Copy MCP server URL', icon: 'i-lucide-link', onSelect: () => copy(`${origin}/mcp`) },
  ],
])
</script>

<template>
  <span class="flex items-center gap-3 text-sm text-highlighted">
    <button
      type="button"
      class="transition-colors hover:text-primary"
      @click="copy($fetch<string>(rawPath))"
    >
      <RollText
        :value="copied ? 'Copied' : 'Copy page'"
        class="inline-block"
      />
    </button>

    <UDropdownMenu
      :items="items"
      :content="{ align: 'start' }"
      size="sm"
    >
      <button
        type="button"
        aria-label="More ways to use this page"
        class="flex text-dimmed transition-colors hover:text-primary"
      >
        <UIcon
          name="i-lucide-chevron-down"
          class="size-4"
        />
      </button>
    </UDropdownMenu>
  </span>
</template>
