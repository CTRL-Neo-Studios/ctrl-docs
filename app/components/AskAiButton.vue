<script setup lang="ts">
// Opens the assistant panel. Styled as a sibling of UContentSearchButton; renders nothing without the assistant.
defineProps<{ iconOnly?: boolean }>()

const { isEnabled, isOpen, toggle } = useAssistant()
</script>

<template>
  <UButton
    v-if="isEnabled"
    icon="i-lucide-sparkles"
    :label="iconOnly ? undefined : 'Ask AI'"
    aria-label="Ask AI"
    :aria-expanded="isOpen"
    color="neutral"
    variant="ghost"
    @click="toggle"
  >
    <template
      v-if="!iconOnly"
      #trailing
    >
      <span class="ms-auto flex items-center gap-0.5">
        <UKbd value="meta" />
        <UKbd value="I" />
      </span>
    </template>
  </UButton>
</template>
