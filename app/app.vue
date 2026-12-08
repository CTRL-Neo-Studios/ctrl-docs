<script setup lang="ts">
// Replaces Docus's app shell: no header, no footer. Layouts own the chrome.
const { seo } = useAppConfig()
const site = useSiteConfig()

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

const { data: searchFiles } = useLazyAsyncData('search', () => queryCollectionSearchSections('docs'), { server: false })

const { toggle: toggleColorMode } = useColorModeToggle()
defineShortcuts({ d: toggleColorMode })

// Docus's chat panel (Ctrl/⌘ I). Absent unless the site was built with an OpenRouter key.
const { isEnabled: isAssistantEnabled } = useAssistant()

// Shared by every motion-v animation. CSS motion uses the same curve as --ease-out.
const transition = { duration: 0.4, ease: [0.16, 1, 0.3, 1] as const }
</script>

<template>
  <UApp>
    <!-- reduced-motion="user": people who ask for less motion get state changes without movement. -->
    <MotionConfig
      :transition="transition"
      reduced-motion="user"
    >
      <NuxtLoadingIndicator color="var(--ui-primary)" />

      <!-- The assistant panel docks on the right and narrows the page instead of covering it. -->
      <div class="flex">
        <div class="min-w-0 flex-1">
          <NuxtLayout>
            <NuxtPage />
          </NuxtLayout>
        </div>

        <ClientOnly v-if="isAssistantEnabled">
          <LazyAssistantPanel />
        </ClientOnly>
      </div>

      <!-- No theme commands in search: the toggle and the `d` key switch themes through the wipe. -->
      <LazyUContentSearch
        :files="searchFiles"
        :navigation="navigation ?? undefined"
        :color-mode="false"
      />
    </MotionConfig>
  </UApp>
</template>
