<script setup lang="ts">
import type { NuxtError } from '#app'

// Replaces Docus's error page, which brings back the header.
const props = defineProps<{ error: NuxtError }>()

const notFound = computed(() => props.error.statusCode === 404)

useHead({ htmlAttrs: { lang: 'en' } })

// The shader engine is a large download for a decoration: ask for it only once the page is up and the browser is idle.
const idle = ref(false)
onNuxtReady(() => {
  idle.value = true
})
useSeoMeta({ title: notFound.value ? 'Page not found' : 'Error' })
</script>

<template>
  <UApp>
    <div class="flex min-h-svh flex-col lg:flex-row">
      <!-- Flavour only: a band above the message on small screens, the empty right half on large ones.
           No border of its own: without WebGPU it is just empty space. -->
      <div
        aria-hidden="true"
        class="h-16 shrink-0 sm:h-24 lg:order-last lg:h-auto lg:w-1/2"
      >
        <LazyDitherField
          v-if="idle"
          flip
        />
      </div>

      <div class="flex flex-1 flex-col justify-center px-5 py-16 sm:px-10 lg:px-16">
        <p class="rise font-display text-[11px] uppercase tracking-widest text-muted">
          Error
        </p>
        <p
          class="rise mt-6 font-display text-8xl leading-none text-primary sm:text-9xl"
          style="--i: 1"
        >
          {{ error.statusCode }}
        </p>
        <p
          class="rise mt-8 max-w-md text-lg text-pretty text-muted"
          style="--i: 2"
        >
          {{ notFound ? 'There is no page at this address. It may have moved when the docs were reorganised by library.' : error.message }}
        </p>
        <div
          class="rise mt-10"
          style="--i: 3"
        >
          <UButton
            label="Library index"
            trailing-icon="i-lucide-arrow-right"
            color="neutral"
            variant="outline"
            @click="clearError({ redirect: '/' })"
          />
        </div>
      </div>
    </div>
  </UApp>
</template>
