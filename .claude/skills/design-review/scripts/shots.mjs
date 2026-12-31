import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { jobs, launch, openLearner, pool, readSeed, sizesFrom } from './browser.mjs'
import { clearOnboarding, settle } from './settle.mjs'

const pick = (all, env) =>
  env ? all.filter((each) => env.split(',').includes(each.name ?? each)) : all
const SIZES = sizesFrom(process.env.SIZES)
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
  console.error(`usage: shots.mjs <base-url> <out-dir> <route [>> act …]> […]
acts: click=<name>[|<ru name>]  hover=<name>  press=<key>  type=<text>  slide=<0..1>  wait=<ms>  scroll
env:  SIZES=<name|alias|phones|tablets|laptops|quick,…>  THEMES=light,dark  LANGUAGES=en,ru
      JOBS=<parallel contexts>  SEED=<file.json>  REDUCED=1  ONBOARDING=1
      TABS=<n>  the focus walk after each step (default 40, 0 skips): any ring cut by a scroller, a clip or the window`)
  process.exit(2)
}
mkdirSync(out, { recursive: true })
// Prettier starts a lone arrow function with a `;`, which would end the expression we wrap it in.
const inPage = (file) =>
  readFileSync(new URL(file, import.meta.url), 'utf8')
    .trim()
    .replace(/^;/, '')
const inspect = inPage('./inspect.js')
const ringCut = inPage('./ring-cut.js')
const TABS = Number(process.env.TABS ?? 40)
const seed = readSeed()
const reducedMotion = process.env.REDUCED === '1'
const started = Date.now()

const ROLES = [
  'button',
  'link',
  'tab',
  'radio',
  'menuitem',
  'menuitemradio',
  'menuitemcheckbox',
  'option',
  'switch',
  'checkbox',
]
const named = (page, name) =>
  ROLES.slice(1)
    .reduce(
      (found, role) => found.or(page.getByRole(role, { name, exact: true })),
      page.getByRole(ROLES[0], { name, exact: true }),
    )
    .first()

const scroller = () => {
  const all = [document.scrollingElement, ...document.querySelectorAll('*')].filter(
    (el) =>
      el &&
      el.scrollHeight > el.clientHeight + 40 &&
      (el === document.scrollingElement || /(auto|scroll)/.test(getComputedStyle(el).overflowY)),
  )
  return all.sort((a, b) => b.clientHeight - a.clientHeight)[0] ?? null
}

const scoreDrawn = () =>
  ![...document.querySelectorAll('[data-slot="score-skeleton"]')].some((each) => {
    const box = each.getBoundingClientRect()
    let top = 0
    let bottom = innerHeight
    for (let up = each.parentElement; up; up = up.parentElement) {
      const style = getComputedStyle(up)
      if (/(auto|scroll|hidden)/.test(style.overflowY)) {
        const edge = up.getBoundingClientRect()
        top = Math.max(top, edge.top)
        bottom = Math.min(bottom, edge.bottom)
      }
    }
    return box.bottom > top && box.top < bottom
  }) &&
  (!document.querySelector('[data-slot="score"]') ||
    document.querySelector('[data-slot="score"] svg g.note'))

const markBaseLayers = () => {
  const layerSignature = (el) => {
    const r = el.getBoundingClientRect()
    return `${Math.round(r.width)}x${Math.round(r.height)}x${el.getElementsByTagName('*').length}`
  }
  for (const el of document.querySelectorAll('body *')) {
    const style = getComputedStyle(el)
    if (
      style.position === 'fixed' ||
      style.position === 'sticky' ||
      (style.position === 'absolute' && Number(style.zIndex) >= 10)
    )
      el.setAttribute('data-shot-base', layerSignature(el))
  }
}

async function shootAll(browser, size, theme, language) {
  const problems = []
  let shots = 0
  const { context, page } = await openLearner(browser, size, {
    theme,
    locale: language.locale,
    seed,
    reducedMotion,
  })
  page.on('pageerror', (error) => problems.push(`${page.url()}: ${error.message}`))
  for (const step of steps) {
    const [route, ...acts] = step.split(' >> ')
    const slug =
      step
        .replace(/[^a-z0-9]+/gi, '-')
        .replace(/^-|-$/g, '')
        .slice(0, 80) || 'home'
    const label = `${slug}-${size.name}-${theme}-${language.name}`
    await page.goto(new URL(route, base).href, { waitUntil: 'domcontentloaded' })
    await page
      .waitForFunction(scoreDrawn, null, { timeout: 15000 })
      .catch(() => problems.push(`${label}: the score was not drawn within 15 s`))
    for (const part of await settle(page)) problems.push(`${label}: never settled (${part})`)
    const greeted = await clearOnboarding(page)
    if (greeted.length) problems.push(`${label}: dismissed before shooting: ${greeted.join(', ')}`)
    await page.evaluate(markBaseLayers)
    let scrolls = false
    for (const act of acts) {
      const at = act.indexOf('=')
      const kind = at < 0 ? act : act.slice(0, at)
      const value = at < 0 ? '' : act.slice(at + 1)
      if (kind === 'click' || kind === 'hover') {
        const names = value.split('|')
        const name = (language.name === 'ru' ? names[1] : names[0]) ?? names[0]
        const target = named(page, name)
        const done =
          kind === 'click' ? target.click({ timeout: 5000 }) : target.hover({ timeout: 5000 })
        await done.catch((error) =>
          problems.push(
            `${label}: no “${name}” to ${kind === 'click' ? 'tap' : 'hover'} (${error.message.split('\n')[0]})`,
          ),
        )
        await settle(page, { timeout: 4000 })
      } else if (kind === 'press') {
        await page.keyboard.press(value)
        await settle(page, { timeout: 4000 })
      } else if (kind === 'type') {
        await page.keyboard.type(value)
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
          await settle(page, { timeout: 4000 })
        }
      } else if (kind === 'wait') await page.waitForTimeout(Number(value))
      else if (kind === 'scroll') scrolls = true
      else problems.push(`${label}: unknown act “${act}”`)
    }
    const opened = acts.some((act) => !act.startsWith('scroll') && !act.startsWith('wait'))
    const check = async (suffix, at) => {
      for (const part of await settle(page))
        problems.push(`${label}${suffix}: never settled (${part})`)
      await page.screenshot({ path: join(out, `${label}${suffix}.png`) })
      shots += 1
      for (const line of await page.evaluate(`(${inspect})(${JSON.stringify(at)}, ${opened})`))
        problems.push(`${label}${suffix}: ${line}`)
    }
    await check('', scrolls ? 'top' : 'only')
    if (scrolls)
      for (const [suffix, part] of [
        ['-mid', 0.5],
        ['-end', 1],
      ]) {
        await page.evaluate(
          ([find, part]) => {
            const el = new Function(`return (${find})`)()()
            if (el) el.scrollTop = (el.scrollHeight - el.clientHeight) * part
          },
          [scroller.toString(), part],
        )
        await page.waitForTimeout(400)
        await check(suffix, suffix.slice(1))
      }
    for (let step = 0; step < TABS; step += 1) {
      await page.keyboard.press('Tab')
      const cut = await page.evaluate(`(${ringCut})()`)
      if (cut) problems.push(`${label}: ${cut}`)
    }
    const over = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    )
    if (over > 0) problems.push(`${label}: ${over}px wider than the screen`)
    if (await page.evaluate(() => document.querySelector('vite-error-overlay') !== null))
      problems.push(`${label}: the dev server shows a build error`)
  }
  await context.close()
  return { shots, problems }
}

const combos = SIZES.flatMap((size) =>
  THEMES.flatMap((theme) => LANGUAGES.map((language) => ({ size, theme, language }))),
)
const browser = await launch()
let finished = 0
const results = await pool(combos, jobs(), async ({ size, theme, language }) => {
  const result = await shootAll(browser, size, theme, language).catch((error) => ({
    shots: 0,
    problems: [`${size.name}-${theme}-${language.name}: ${error.message.split('\n')[0]}`],
  }))
  finished += 1
  console.log(
    `[${finished}/${combos.length}] ${size.name} ${theme} ${language.name}: ${result.shots} shots, ${result.problems.length} problems`,
  )
  return result
})
await browser.close()

const shots = results.reduce((sum, result) => sum + result.shots, 0)
const problems = [...new Set(results.flatMap((result) => result.problems))].sort()
const kinds = {}
for (const problem of problems) {
  const kind = /: ([A-Z]+) /.exec(problem)?.[1] ?? 'OTHER'
  kinds[kind] = (kinds[kind] ?? 0) + 1
}
writeFileSync(
  join(out, 'report.json'),
  JSON.stringify(
    { steps, shots, seconds: Math.round((Date.now() - started) / 1000), kinds, problems },
    null,
    2,
  ),
)
for (const problem of problems) console.log(`PROBLEM ${problem}`)
console.log(
  `${shots} screenshots in ${out} in ${Math.round((Date.now() - started) / 1000)} s; ${problems.length} problems${
    problems.length
      ? ` (${Object.entries(kinds)
          .map(([kind, count]) => `${count} ${kind}`)
          .join(', ')})`
      : ''
  }; report.json beside them`,
)
process.exitCode = problems.length > 0 ? 1 : 0
