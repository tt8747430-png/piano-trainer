import { chromium } from 'playwright'
const [size] = process.argv.slice(2); const [w, h] = size.split('x').map(Number)
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const p = await b.newPage({ viewport: { width: w, height: h } })
await p.goto('http://localhost:5191/practice/chord-player'); await p.waitForTimeout(2500)
await p.getByRole('button', { name: /^Add a chord to/ }).first().focus()
for (const sym of ['G', 'Em7', 'C', 'D7']) { await p.keyboard.type(sym, { delay: Number(process.env.D ?? 0) }); await p.waitForTimeout(300); await p.keyboard.press('Enter'); await p.waitForTimeout(500) }
console.log(await p.evaluate(() => [document.activeElement?.getAttribute('aria-label'), [...document.querySelectorAll('[data-place]')].map(e => e.getAttribute('aria-label')).join(' | ')]))
await b.close()
