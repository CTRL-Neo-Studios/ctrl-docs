<script setup lang="ts">
import type { NuxtError } from '#app'

// Replaces Docus's error page, which brings back the header.
const props = defineProps<{ error: NuxtError }>()

const notFound = computed(() => props.error.statusCode === 404)

useHead({ htmlAttrs: { lang: 'en' } })
useSeoMeta({ title: notFound.value ? 'Page not found' : 'Error' })
</script>

<template>
  <UApp>
    <div class="mx-auto flex min-h-svh max-w-7xl flex-col justify-center px-5 sm:px-10">
      <p class="font-display text-[11px] uppercase tracking-widest text-muted">
        Error
      </p>
      <p class="mt-6 font-display text-8xl leading-none text-primary sm:text-9xl">
        {{ error.statusCode }}
      </p>
      <p class="mt-8 max-w-md text-lg text-pretty text-muted">
        {{ notFound ? 'There is no page at this address. It may have moved when the docs were reorganised by library.' : error.message }}
      </p>
      <div class="mt-10">
        <UButton
          label="Library index"
          trailing-icon="i-lucide-arrow-right"
          color="neutral"
          variant="outline"
          @click="clearError({ redirect: '/' })"
        />
      </div>
    </div>
  </UApp>
</template>
