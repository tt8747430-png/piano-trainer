import { chromium } from 'playwright'
const [size, out] = process.argv.slice(2); const [w, h] = size.split('x').map(Number)
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const p = await b.newPage({ viewport: { width: w, height: h }, hasTouch: true })
await p.goto('http://localhost:5191/practice/chord-player'); await p.waitForTimeout(2500)
await p.getByRole('button', { name: /^Add a chord to/ }).first().click(); await p.waitForTimeout(1500)
console.log(await p.evaluate(() => { const r = (e) => e && JSON.stringify(e.getBoundingClientRect().toJSON(), ['top','bottom','height']); const m = document.querySelector('main'); return { main: r(m), scroll: m.scrollTop, tile: r(document.querySelector('ol [aria-roledescription]')), sheet: r(document.querySelector('[role=dialog][data-swipe-direction=down]')) } }))
await p.screenshot({ path: out }); await b.close()
