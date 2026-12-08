<script setup lang="ts">
// Text that changes in place: the old value rolls out and the new one rolls in, like a counter wheel.
// A higher value arrives from below, a lower one from above.
const props = defineProps<{ value: string }>()

const direction = ref(1)
watch(() => props.value, (next, previous) => {
  direction.value = next > previous ? 1 : -1
}, { flush: 'sync' })

const variants = {
  enter: (direction: number) => ({ y: `${direction * 100}%`, opacity: 0 }),
  rest: { y: 0, opacity: 1 },
  exit: (direction: number) => ({ y: `${direction * -100}%`, opacity: 0 }),
}
</script>

<template>
  <span class="relative overflow-hidden align-bottom">
    <AnimatePresence
      mode="popLayout"
      :initial="false"
      :custom="direction"
    >
      <Motion
        :key="value"
        as="span"
        class="block truncate"
        :variants="variants"
        :custom="direction"
        initial="enter"
        animate="rest"
        exit="exit"
      >
        {{ value }}
      </Motion>
    </AnimatePresence>
  </span>
</template>
