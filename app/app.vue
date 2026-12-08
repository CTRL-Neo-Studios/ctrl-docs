<script setup lang="ts">
// Replaces Docus's app shell: no header, no footer. Layouts own the chrome.
const { seo } = useAppConfig()
const site = useSiteConfig()
useDocusShortcuts()

useHead({
  htmlAttrs: { lang: 'en' },
  link: [{ rel: 'icon', href: '/favicon.ico' }],
})

useSeoMeta({
  titleTemplate: seo.titleTemplate,
  title: seo.title,
  description: seo.description,
  ogSiteName: site.name,
  twitterCard: 'summary_large_image',
})

const { data: navigation } = await useAsyncData('navigation', () => queryCollectionNavigation('docs'))
provide('navigation', navigation)
</script>

<template>
  <UApp>
    <NuxtLoadingIndicator color="var(--ui-primary)" />

    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>

    <ClientOnly>
      <AppSearch :navigation="navigation ?? undefined" />
    </ClientOnly>
  </UApp>
</template>
