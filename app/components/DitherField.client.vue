<script setup lang="ts">
import { Shader, Dither, LinearGradient, SimplexNoise } from 'shaders/vue'

// Decoration only: a field of square pixels, dense on one side and dissolving toward the other,
// that drifts slowly. Needs WebGPU; without it the canvas stays empty and nothing else changes.
// `flip` puts the dense side on the right.
const props = defineProps<{ flip?: boolean }>()

const { isDark } = useColorModeToggle()
const reducedMotion = useReducedMotion()

const ink = computed(() => isDark.value ? '#fafafa' : '#18181b')
const accent = computed(() => isDark.value ? '#fd3535' : '#eb1717')
const speed = computed(() => reducedMotion.value ? 0 : 0.12)

// The field fades in once the GPU has drawn its first frame, instead of popping in.
const ready = ref(false)

// Horizontal positions (0 = left edge, 1 = right edge) of the dense side, the empty side,
// and the point where the crimson has run out.
const dense = computed(() => ({ x: props.flip ? 1 : 0, y: 0.5 }))
const empty = computed(() => ({ x: props.flip ? 0 : 1, y: 0.5 }))
const gradeEnd = computed(() => ({ x: props.flip ? 0.55 : 0.45, y: 0.5 }))
</script>

<template>
  <!-- disable-telemetry: the library otherwise samples visitors' frame rates and posts them to shaders.com. -->
  <Shader
    disable-telemetry
    aria-hidden="true"
    class="size-full transition-opacity duration-700"
    :class="ready ? 'opacity-100' : 'opacity-0'"
    @ready="ready = true"
  >
    <!-- Brightness to dither: a falloff from the dense side, broken up by slow noise. -->
    <Dither
      id="field"
      pattern="bayer8"
      :pixel-size="6"
      color-a="transparent"
      :color-b="ink"
    >
      <LinearGradient
        color-a="#c8c8c8"
        color-b="#000000"
        :start="dense"
        :end="empty"
      />
      <SimplexNoise
        color-a="#000000"
        color-b="#ffffff"
        :scale="1.5"
        :speed="speed"
        blend-mode="overlay"
      />
    </Dither>

    <!-- Colour grade: toward the dense side, pixels of the same grid switch to crimson (whole pixels, never a blend).
         The lowered threshold keeps crimson out of the sparse end. -->
    <Dither
      pattern="bayer8"
      :pixel-size="6"
      :threshold="0.35"
      color-a="transparent"
      :color-b="accent"
      mask-source="field"
    >
      <LinearGradient
        color-a="#ffffff"
        color-b="#000000"
        :start="dense"
        :end="gradeEnd"
      />
      <SimplexNoise
        color-a="#000000"
        color-b="#ffffff"
        :scale="1.5"
        :speed="speed"
        blend-mode="overlay"
      />
    </Dither>
  </Shader>
</template>
