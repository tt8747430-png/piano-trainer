import { chromium } from 'playwright'
const [size] = process.argv.slice(2); const [w, h] = size.split('x').map(Number)
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const p = await b.newPage({ viewport: { width: w, height: h } })
await p.goto('http://localhost:5191/practice/chord-player'); await p.waitForTimeout(2500)
const typeIn = async (plus, syms) => { await plus.focus(); for (const s of syms) { await p.keyboard.type(s, { delay: 60 }); await p.waitForTimeout(300); await p.keyboard.press('Enter'); await p.waitForTimeout(400) } }
await typeIn(p.getByRole('button', { name: /^Add a chord to/ }).first(), ['G', 'C', 'D', 'Em', 'Am'])
await p.getByRole('button', { name: /^Add section/ }).click(); await p.waitForTimeout(500)
await typeIn(p.getByRole('button', { name: /^Add a chord to/ }).nth(1), ['F', 'G7'])
const at = async (l) => console.log(l, await p.evaluate(() => document.activeElement?.getAttribute('aria-label') ?? document.activeElement?.tagName))
await at('start')
for (const k of ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowRight', 'ArrowRight', 'ArrowUp', 'ArrowDown']) { await p.keyboard.press(k); await p.waitForTimeout(200); await at(k) }
await p.screenshot({ path: process.env.OUT ?? '/tmp/ud.png' })
await b.close()
