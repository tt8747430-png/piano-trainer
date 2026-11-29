import { chromium } from 'playwright'
const [size] = process.argv.slice(2); const [w, h] = size.split('x').map(Number)
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const p = await b.newPage({ viewport: { width: w, height: h } })
await p.goto('http://localhost:5191/practice/chord-player'); await p.waitForTimeout(2500)
await p.getByRole('button', { name: /^Add a chord to/ }).first().focus()
for (const sym of ['G', 'C']) { await p.keyboard.type(sym, { delay: 60 }); await p.waitForTimeout(300); await p.keyboard.press('Enter'); await p.waitForTimeout(500) }
const at = async (l) => console.log(l, await p.evaluate(() => document.activeElement?.getAttribute('aria-label') ?? document.activeElement?.tagName))
await at('start'); await p.keyboard.press('ArrowLeft'); await p.waitForTimeout(200); await at('← from +')
await p.keyboard.press('ArrowRight'); await p.waitForTimeout(200); await at('→ from last'); await p.keyboard.press('ArrowDown'); await p.waitForTimeout(200); await at('↓')
await b.close()
