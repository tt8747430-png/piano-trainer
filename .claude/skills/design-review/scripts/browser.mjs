import { existsSync, readFileSync } from 'node:fs'
import { availableParallelism } from 'node:os'
import { fileURLToPath } from 'node:url'
import { createRequire } from 'node:module'

// Playwright: the machine's, found through NODE_PATH (which only require reads), else the repo's @playwright/test.
const require = createRequire(import.meta.url)
const { chromium } = (() => {
  try {
    return require('playwright')
  } catch {
    return require('@playwright/test')
  }
})()

// The app's checkout: piano-trainer/.claude/skills/design-review/scripts/ → piano-trainer/.
export const TRAINER = fileURLToPath(new URL('../../../../', import.meta.url))

export const SIZES = [
  {
    name: 'iphone-17-pro',
    alias: 'phone',
    width: 402,
    height: 874,
    touch: true,
    insets: { top: 62, bottom: 34 },
    standalone: true,
  },
  {
    name: 'iphone-app',
    alias: 'phone-small',
    width: 393,
    height: 852,
    touch: true,
    insets: { top: 59, bottom: 34 },
    standalone: true,
  },
  { name: 'iphone-safari', alias: 'phone-safari', width: 393, height: 695, touch: true },
  {
    name: 'iphone-side',
    alias: 'phone-side',
    width: 852,
    height: 393,
    touch: true,
    insets: { left: 59, right: 59, bottom: 21 },
    standalone: true,
  },
  { name: 'ipad-mini', alias: 'ipad', width: 744, height: 1133, touch: true, standalone: true },
  { name: 'tablet-side', alias: 'tablet', width: 1024, height: 768, touch: true, standalone: true },
  { name: 'macbook-safari', alias: 'mac', width: 1710, height: 904, touch: false },
  { name: 'macbook-app', alias: 'mac-app', width: 1710, height: 984, touch: false },
]

export const SIZE_GROUPS = {
  phones: ['iphone-17-pro', 'iphone-app', 'iphone-safari', 'iphone-side'],
  tablets: ['ipad-mini', 'tablet-side'],
  laptops: ['macbook-safari', 'macbook-app'],
  quick: ['iphone-17-pro', 'macbook-safari'],
}

export function sizesFrom(list) {
  if (!list) return SIZES
  const names = list.split(',').flatMap((name) => SIZE_GROUPS[name] ?? [name])
  const unknown = names.filter(
    (name) => !SIZES.some((size) => size.name === name || size.alias === name),
  )
  if (unknown.length)
    throw new Error(
      `unknown size: ${unknown.join(', ')} (sizes: ${SIZES.map((size) => size.name).join(', ')}; groups: ${Object.keys(SIZE_GROUPS).join(', ')})`,
    )
  return SIZES.filter((size) => names.includes(size.name) || names.includes(size.alias))
}

export function sizeOf(name) {
  return SIZES.find((size) => size.name === name || size.alias === name)
}

const CHROMIUM = ['/opt/pw-browsers/chromium']

export async function launch({ args = [] } = {}) {
  const executablePath =
    process.env.PLAYWRIGHT_CHROMIUM ?? CHROMIUM.find((path) => existsSync(path))
  const proxy = process.env.HTTPS_PROXY
    ? { server: process.env.HTTPS_PROXY, bypass: 'localhost,127.0.0.1' }
    : undefined
  return chromium.launch({
    ...(executablePath ? { executablePath } : {}),
    ...(proxy ? { proxy } : {}),
    args: ['--autoplay-policy=no-user-gesture-required', ...args],
  })
}

export function settingsVersion() {
  const store = readFileSync(`${TRAINER}src/entities/settings/model/saved-as.ts`, 'utf8')
  const version = Number(/SETTINGS_VERSION = (\d+)/.exec(store)?.[1])
  if (!Number.isInteger(version))
    throw new Error('SETTINGS_VERSION not found in the settings store')
  return version
}

export function readSeed(file = process.env.SEED) {
  return file ? JSON.parse(readFileSync(file, 'utf8')) : {}
}

export async function openLearner(
  browser,
  size,
  {
    theme = 'light',
    locale = 'en-GB',
    seed = {},
    settings = {},
    reducedMotion = false,
    scale = 2,
  } = {},
) {
  const context = await browser.newContext({
    viewport: { width: size.width, height: size.height },
    deviceScaleFactor: scale,
    hasTouch: size.touch,
    isMobile: size.touch,
    colorScheme: theme,
    locale,
    reducedMotion: reducedMotion ? 'reduce' : 'no-preference',
  })
  await context.addInitScript(
    ([version, standalone, saved, state]) => {
      for (const [key, value] of Object.entries(saved))
        if (!localStorage.getItem(key)) localStorage.setItem(key, value)
      if (!localStorage.getItem('pt-settings'))
        localStorage.setItem('pt-settings', JSON.stringify({ state, version }))
      if (standalone) Object.defineProperty(navigator, 'standalone', { get: () => true })
    },
    [settingsVersion(), Boolean(size.standalone), seed, settings],
  )
  const page = await context.newPage()
  if (size.insets) {
    const cdp = await context.newCDPSession(page)
    await cdp.send('Emulation.setSafeAreaInsetsOverride', {
      insets: { top: 0, bottom: 0, left: 0, right: 0, ...size.insets },
    })
  }
  return { context, page }
}

export function jobs(wanted = process.env.JOBS) {
  const most = Math.max(1, availableParallelism())
  return Math.max(1, Math.min(most, Number(wanted) || Math.min(4, most)))
}

export async function pool(items, size, work) {
  const results = new Array(items.length)
  let next = 0
  const worker = async () => {
    while (next < items.length) {
      const at = next++
      results[at] = await work(items[at], at)
    }
  }
  await Promise.all(Array.from({ length: Math.min(size, items.length) }, worker))
  return results
}
