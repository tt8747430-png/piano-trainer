import { chromium } from 'playwright'
const [out, size] = process.argv.slice(2); const [W, H] = size.split('x').map(Number)
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const p = await b.newPage({ viewport: { width: W, height: H } })
await p.goto('http://localhost:5191/practice/chord-player'); await p.waitForTimeout(2500)
console.log(await p.evaluate(() => { const e = document.querySelector('[aria-label^="Add a chord to"]'); const r = e.getBoundingClientRect(); return [Math.round(r.x), Math.round(r.width), Math.round(r.height), getComputedStyle(e).fontSize] }))
await p.screenshot({ path: out }); await b.close()
