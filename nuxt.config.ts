import { readdirSync } from 'node:fs'

const contentDir = new URL('./content/', import.meta.url)
const stripOrder = (name: string) => name.replace(/^\d+\./, '').replace(/\.md$/, '')

// Path of a folder's first page, in the order Nuxt Content sorts navigation (by file name).
function firstPage(dir: URL, path = ''): string {
  const first = readdirSync(dir, { withFileTypes: true }).filter(e => !e.name.startsWith('.')).sort((a, b) => a.name.localeCompare(b.name))[0]!
  const next = `${path}/${stripOrder(first.name)}`
  return first.isDirectory() ? firstPage(new URL(`${first.name}/`, dir), next) : next
}

// Each top-level content folder is a library; `/<library>` has no page, so it opens the library's first page.
const libraryRedirects = Object.fromEntries(readdirSync(contentDir, { withFileTypes: true })
  .filter(e => e.isDirectory())
  .map(e => [`/${stripOrder(e.name)}`, { redirect: { to: firstPage(new URL(`${e.name}/`, contentDir), `/${stripOrder(e.name)}`), status: 301 } }]))

export default defineNuxtConfig({
  modules: ['nuxt-studio', 'motion-v/nuxt'],
  site: {
    name: 'CTRL Docs',
  },
  app: {
    // The leaving view fades (`.page-leave-*` in app.css); the arriving one animates its own blocks.
    pageTransition: { name: 'page', mode: 'out-in' },
    layoutTransition: { name: 'page', mode: 'out-in' },
  },
  router: {
    options: {
      // Jumping to a section of the current page scrolls there instead of cutting.
      scrollBehaviorType: 'smooth',
    },
  },
  docus: {
    // On when an OpenRouter key is present at build time; served by server/api/assistant.post.ts.
    assistant: {
      enabled: !!process.env.OPENROUTER_API_KEY,
      apiPath: '/api/assistant',
      model: 'qwen/qwen3.8-flash',
    },
  },
  content: {
    build: {
      markdown: {
        highlight: {
          // Added to Docus's defaults: languages the libraries' docs are written in.
          langs: ['csharp', 'java', 'xml', 'sql', 'dotenv', 'typescript'],
          // Muted palette: syntax colour shouldn't compete with the crimson accent.
          theme: {
            default: 'vitesse-light',
            light: 'vitesse-light',
            dark: 'vitesse-dark',
          },
        },
      },
    },
  },
  routeRules: {
    ...libraryRedirects,
    // NeoGameLib's reference pages moved under `core/` in the 0.4 rewrite.
    ...Object.fromEntries(['game-objects', 'rendering', 'collision', 'input', 'ui', 'systems']
      .map(page => [`/neogamelib/${page}`, { redirect: { to: `/neogamelib/core/${page}`, status: 301 } }])),
    // The site used to be served under `/en`.
    '/en/getting-started/**': { redirect: { to: '/', status: 301 } },
    '/en/**': { redirect: { to: '/**', status: 301 } },
  },
})
