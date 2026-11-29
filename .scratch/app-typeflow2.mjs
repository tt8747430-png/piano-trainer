import { chromium } from 'playwright'
const [size] = process.argv.slice(2); const [w, h] = size.split('x').map(Number)
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const p = await b.newPage({ viewport: { width: w, height: h } })
await p.goto('http://localhost:5191/practice/chord-player'); await p.waitForTimeout(2500)
await p.getByRole('button', { name: /^Add a chord to/ }).first().focus()
const at = async (l) => console.log(l, await p.evaluate(() => (document.activeElement?.tagName ?? '') + ' ' + (document.activeElement?.getAttribute('aria-label') ?? '')))
await p.keyboard.type('G', { delay: 60 }); await p.waitForTimeout(500); await at('after G')
await p.keyboard.press('Enter'); await p.waitForTimeout(100); await at('100ms after Enter'); await p.waitForTimeout(600); await at('700ms after Enter')
await b.close()
