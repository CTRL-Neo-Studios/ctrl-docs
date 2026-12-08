/**
 * Switches between light and dark inside a view transition, so the new theme wipes in
 * (see `wipe` in app.css) instead of snapping. Browsers without view transitions just switch.
 */
export function useColorModeToggle() {
  const colorMode = useColorMode()

  const isDark = computed(() => colorMode.value === 'dark')

  function toggle() {
    const next = isDark.value ? 'light' : 'dark'
    if (!document.startViewTransition) {
      colorMode.preference = next
      return
    }
    document.startViewTransition(() => {
      colorMode.preference = next
      return nextTick()
    })
  }

  return { isDark, toggle }
}
