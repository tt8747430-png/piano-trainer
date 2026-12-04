import { mkdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { chromium } from '@playwright/test'
import { clearOnboarding, settle } from './settle.mjs'

const ALL_SIZES = [
  { name: 'iphone-app', width: 393, height: 852, touch: true, insets: { top: 59, bottom: 34 }, standalone: true },
  { name: 'iphone-safari', width: 393, height: 695, touch: true },
  { name: 'iphone-side', width: 852, height: 393, touch: true, insets: { left: 59, right: 59, bottom: 21 }, standalone: true },
  { name: 'iphone-17-pro', width: 402, height: 874, touch: true, insets: { top: 62, bottom: 34 }, standalone: true },
  { name: 'ipad-mini', width: 744, height: 1133, touch: true, standalone: true },
  { name: 'tablet-side', width: 1024, height: 768, touch: true, standalone: true },
  { name: 'macbook-safari', width: 1710, height: 904, touch: false },
  { name: 'macbook-app', width: 1710, height: 984, touch: false },
]
const pick = (all, env) => (env ? all.filter((each) => env.split(',').includes(each.name ?? each)) : all)
const SIZES = pick(ALL_SIZES, process.env.SIZES)
const THEMES = pick(['light', 'dark'], process.env.THEMES)
const LANGUAGES = pick(
  [
    { name: 'en', locale: 'en-GB' },
    { name: 'ru', locale: 'ru-RU' },
  ],
  process.env.LANGUAGES ?? 'en',
)

const [base, out, ...steps] = process.argv.slice(2)
if (!base || !out || steps.length === 0) {
  console.error('usage: shots.mjs <base-url> <out-dir> <route [>> act …]> […]')
  process.exit(2)
}
mkdirSync(out, { recursive: true })
const inspect = readFileSync(new URL('./inspect.js', import.meta.url), 'utf8')

const settingsVersion = Number(
  /SETTINGS_VERSION = (\d+)/.exec(readFileSync('src/entities/settings/model/store.ts', 'utf8'))?.[1],
)

const seed = process.env.SEED ? JSON.parse((await import('node:fs')).readFileSync(process.env.SEED, 'utf8')) : {}
const executablePath = process.env.PLAYWRIGHT_CHROMIUM ?? '/opt/pw-browsers/chromium'
const proxy = process.env.HTTPS_PROXY ? { server: process.env.HTTPS_PROXY, bypass: 'localhost,127.0.0.1' } : undefined
const browser = await chromium.launch({ executablePath, ...(proxy ? { proxy } : {}) })
const problems = []
let shots = 0

const scroller = () => {
  const all = [document.scrollingElement, ...document.querySelectorAll('*')].filter(
    (el) => el && el.scrollHeight > el.clientHeight + 40 && /(auto|scroll)/.test(getComputedStyle(el).overflowY + (el === document.scrollingElement ? 'auto' : '')),
  )
  return all.sort((a, b) => b.clientHeight - a.clientHeight)[0] ?? null
}

for (const size of SIZES) {
  for (const theme of THEMES) {
    for (const language of LANGUAGES) {
      const context = await browser.newContext({
        viewport: { width: size.width, height: size.height },
        deviceScaleFactor: 2,
        hasTouch: size.touch,
        isMobile: size.touch,
        colorScheme: theme,
        locale: language.locale,
      })
      await context.addInitScript(
        ([version, standalone, saved]) => {
          for (const [key, value] of Object.entries(saved)) if (!localStorage.getItem(key)) localStorage.setItem(key, value)
          if (!localStorage.getItem('pt-settings'))
            localStorage.setItem('pt-settings', JSON.stringify({ state: {}, version }))
          if (standalone) Object.defineProperty(navigator, 'standalone', { get: () => true })
        },
        [settingsVersion, Boolean(size.standalone), seed],
      )
      const page = await context.newPage()
      if (size.insets) {
        const cdp = await context.newCDPSession(page)
        await cdp.send('Emulation.setSafeAreaInsetsOverride', {
          insets: { top: 0, bottom: 0, left: 0, right: 0, ...size.insets },
        })
      }
      page.on('pageerror', (error) => problems.push(`${page.url()}: ${error.message}`))
      for (const step of steps) {
        const [route, ...acts] = step.split(' >> ')
        await page.goto(new URL(route, base).href, { waitUntil: 'networkidle' })
        await page
          .waitForFunction(() => ![...document.querySelectorAll('[data-slot="score-skeleton"]')].some((each) => { const box = each.getBoundingClientRect(); let top = 0, bottom = innerHeight; for (let up = each.parentElement; up; up = up.parentElement) { const style = getComputedStyle(up); if (/(auto|scroll|hidden)/.test(style.overflowY)) { const edge = up.getBoundingClientRect(); top = Math.max(top, edge.top); bottom = Math.min(bottom, edge.bottom) } } return box.bottom > top && box.top < bottom }) && (!document.querySelector('[data-slot="score"]') || document.querySelector('[data-slot="score"] svg g.note')), null, { timeout: 15000 })
          .catch(() => problems.push(`${route}: the score was not drawn within 15 s`))
        for (const part of await settle(page)) problems.push(`${route}: never settled (${part})`)
        const greeted = await clearOnboarding(page)
        if (greeted.length) problems.push(`${route}: dismissed before shooting: ${greeted.join(', ')}`)
        const slug =
          step.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '').slice(0, 80) || 'home'
        const label = `${slug}-${size.name}-${theme}-${language.name}`
        const check = async (at) => {
          for (const part of await settle(page)) problems.push(`${label}${at}: never settled (${part})`)
          await page.screenshot({ path: join(out, `${label}${at}.png`) })
          shots += 1
          for (const line of await page.evaluate(`(${inspect})(${JSON.stringify(at === '-mid' ? 'mid' : at === '-end' ? 'end' : scrolls ? 'top' : 'only')})`)) problems.push(`${label}${at}: ${line}`)
        }
        let scrolls = false
        for (const act of acts) {
          const [kind, value] = act.split('=')
          if (kind === 'click') {
            const names = value.split('|')
            const name = (language.name === 'ru' ? names[1] : names[0]) ?? names[0]
            const target = page
              .getByRole('button', { name, exact: true })
              .or(page.getByRole('link', { name, exact: true }))
              .or(page.getByRole('tab', { name, exact: true }))
              .or(page.getByRole('radio', { name, exact: true }))
              .or(page.getByRole('menuitem', { name, exact: true }))
              .or(page.getByRole('switch', { name, exact: true }))
              .or(page.getByRole('checkbox', { name, exact: true }))
              .first()
            await target.click({ timeout: 5000 }).catch((error) => problems.push(`${label}: no “${name}” to tap (${error.message.split('\n')[0]})`))
            await page.waitForTimeout(600)
          } else if (kind === 'type') {
            await page.keyboard.type(act.slice('type='.length))
            await page.waitForTimeout(300)
          } else if (kind === 'slide') {
            const box = await page.getByRole('slider').first().boundingBox()
            if (!box) problems.push(`${label}: no slider to drag`)
            else {
              const y = box.y + box.height / 2
              await page.mouse.move(box.x + box.width / 2, y)
              await page.mouse.down()
              await page.mouse.move(box.x + box.width * Number(value), y, { steps: 8 })
              await page.mouse.up()
              await page.waitForTimeout(600)
            }
          } else if (kind === 'wait') await page.waitForTimeout(Number(value))
          else if (kind === 'scroll') scrolls = true
        }
        await check('')
        if (scrolls) {
          for (const [at, part] of [['-mid', 0.5], ['-end', 1]]) {
            await page.evaluate(
              ([find, part]) => {
                const el = eval(`(${find})`)()
                if (el) el.scrollTop = (el.scrollHeight - el.clientHeight) * part
              },
              [scroller.toString(), part],
            )
            await page.waitForTimeout(400)
            await check(at)
          }
        }
        const over = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        )
        if (over > 0) problems.push(`${label}: ${over}px wider than the screen`)
        if (await page.evaluate(() => document.querySelector('vite-error-overlay') !== null))
          problems.push(`${label}: the dev server shows a build error`)
      }
      await context.close()
    }
  }
}
await browser.close()

console.log(`${shots} screenshots in ${out}`)
for (const problem of new Set(problems)) console.log(`PROBLEM ${problem}`)
process.exitCode = problems.length > 0 ? 1 : 0
