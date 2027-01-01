import { existsSync, writeFileSync } from 'node:fs'
import { chromium } from '@playwright/test'
import { preview } from 'vite'
import { root } from './server.mjs'

export const usesSnapshot = false

const FILE = 'src/app/content/covers.json'
const PAGES = ['/', '/songs', '/courses']
const SIZES = [
  { width: 402, height: 874 },
  { width: 1440, height: 900 },
]
const PORT = 4179
const ADDRESS = `http://localhost:${PORT}`
const KEPT = 'opening-pictures'
const QUIET_MS = 4000
const LONGEST_MS = 24_000

const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

const kept = (page) =>
  page.evaluate(async (name) => {
    const names = (await caches.keys()).filter((each) => each.startsWith(name))
    const found = await Promise.all(names.map(async (each) => (await caches.open(each)).matchAll()))
    return Promise.all(found.flat().map((each) => each.text()))
  }, KEPT)

async function drawnOn(address, path, viewport) {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
  try {
    const context = await browser.newContext({ viewport, serviceWorkers: 'block', locale: 'en' })
    await context.route(
      (url) => url.origin !== address || /\/covers-[^/]*\.js$/.test(url.pathname),
      (route) => route.abort(),
    )
    const page = await context.newPage()
    await page.goto(address + path)
    let drawn = []
    for (const until = Date.now() + LONGEST_MS; Date.now() < until;) {
      await page.mouse.wheel(0, viewport.height)
      await pause(QUIET_MS)
      const now = await kept(page)
      if (now.length > 0 && now.length === drawn.length) break
      drawn = now
    }
    return drawn
  } finally {
    await browser.close()
  }
}

export async function run(vite) {
  if (!existsSync(`${root}dist/index.html`)) throw new Error('build the app first: npm run build')
  const { contentHash } = await vite.ssrLoadModule('/src/shared/lib/content-hash.ts')
  const server = await preview({
    root,
    preview: { port: PORT, strictPort: true, host: 'localhost' },
  })
  const covers = new Map()
  try {
    for (const size of SIZES)
      for (const path of PAGES) {
        const drawn = await drawnOn(ADDRESS, path, size)
        if (drawn.length === 0)
          throw new Error(`${path} drew no covers at ${size.width} × ${size.height}`)
        for (const text of drawn) {
          const end = text.indexOf('\n')
          covers.set(contentHash(text.slice(0, end)), text.slice(end + 1))
        }
      }
  } finally {
    await server.close()
  }
  const sorted = Object.fromEntries([...covers].sort(([a], [b]) => a.localeCompare(b)))
  writeFileSync(`${root}${FILE}`, `${JSON.stringify(sorted, null, 2)}\n`)
  console.log(`${covers.size} covers in ${FILE}`)
}
