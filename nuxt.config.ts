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
    // The site used to be served under `/en`.
    '/en/getting-started/**': { redirect: { to: '/', status: 301 } },
    '/en/**': { redirect: { to: '/**', status: 301 } },
  },
})
