import { readFileSync } from 'node:fs'
import { launch, openLearner, readSeed, sizesFrom } from './browser.mjs'
import { clearOnboarding, settle } from './settle.mjs'

const [base, ...routes] = process.argv.slice(2)
if (!base || routes.length === 0) {
  console.error('usage: good.mjs <base-url> <route> […]   env: SIZES=quick SEED=<file.json>')
  process.exit(2)
}
const measure = readFileSync(new URL('./good.js', import.meta.url), 'utf8')
  .trim()
  .replace(/^;/, '')
const browser = await launch()
for (const size of sizesFrom(process.env.SIZES ?? 'quick')) {
  const { context, page } = await openLearner(browser, size, { seed: readSeed(), scale: 1 })
  for (const route of routes) {
    await page.goto(base + route)
    await clearOnboarding(page)
    await settle(page)
    const found = await page.evaluate(`(${measure})()`)
    const title = await page.evaluate(
      () => document.querySelector('h1, h2')?.textContent ?? document.title,
    )
    console.log(`${size.alias} ${route} [${title}]: ${found.length === 0 ? 'good' : ''}`)
    for (const line of found) console.log(`  ${line}`)
  }
  await context.close()
}
await browser.close()
