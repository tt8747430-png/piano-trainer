import { launch, openLearner } from '../../../.claude/skills/owner-way/scripts/browser.mjs'

const BASE = process.env.BASE ?? 'http://localhost:5191'
const SIZES = (process.env.SIZES ?? '1710x984,402x874')
  .split(',')
  .map((each) => each.split('x').map(Number))
const ROUTES = process.argv.slice(2).length ? process.argv.slice(2) : ['/edit/cum-va-fi']
const SHOTS = process.env.SHOTS

const pageScroll = () => {
  const main = document.querySelector('main')
  const bars = [...document.querySelectorAll('*')].filter(
    (each) =>
      each.offsetWidth - each.clientWidth > 0 &&
      /(auto|scroll)/.test(getComputedStyle(each).overflowY) &&
      each.scrollHeight > each.clientHeight + 1,
  )
  return {
    page: getComputedStyle(main).overflowY === 'hidden' ? 0 : main.scrollHeight - main.clientHeight,
    bars: bars.length,
  }
}

const panel = () => {
  const section = document.querySelector('section[role=tabpanel]')
  if (!section) return null
  const box = section.getBoundingClientRect()
  return {
    mode: section.dataset.mode,
    x: Math.round(box.x),
    y: Math.round(box.y),
    w: Math.round(box.width),
    h: Math.round(box.height),
  }
}

const browser = await launch()
const lines = []
for (const [width, height] of SIZES) {
  const { page, context } = await openLearner(
    browser,
    { width, height },
    { scale: Number(process.env.DSF ?? 0.5) },
  )
  for (const route of ROUTES) {
    await page.goto(BASE + route)
    await page.waitForSelector('svg g.note', { timeout: 30000 })
    await page.waitForTimeout(500)
    const scroll = await page.evaluate(pageScroll)
    const found = await page.evaluate(panel)
    lines.push(
      `${width}x${height} ${route}  page scroll ${scroll.page}  scrollbars ${scroll.bars}  panel ${found ? JSON.stringify(found) : 'none'}` +
        (scroll.page > 0 ? '  PROBLEM page scrolls' : ''),
    )
    if (SHOTS)
      await page.screenshot({
        path: `${SHOTS}/${width}-${route.replace(/[^a-z0-9]+/gi, '-')}.jpg`,
        type: 'jpeg',
        quality: 70,
      })
  }
  await context.close()
}
await browser.close()
console.log(lines.join('\n'))
