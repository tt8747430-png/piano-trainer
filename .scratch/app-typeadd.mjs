import { chromium } from 'playwright'
const [out, size] = process.argv.slice(2); const [w, h] = size.split('x').map(Number)
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const p = await b.newPage({ viewport: { width: w, height: h } })
await p.goto('http://localhost:5191/practice/chord-player'); await p.waitForTimeout(2500)
await p.getByRole('button', { name: /^Add a chord to/ }).first().focus(); await p.waitForTimeout(200)
await p.keyboard.press('KeyG'); await p.waitForTimeout(900)
if (process.env.UNDO) { await p.keyboard.press("Escape"); await p.waitForTimeout(300); await p.keyboard.press("Control+KeyZ"); await p.waitForTimeout(500) }
if (process.env.RING) console.log(await p.evaluate(() => { const e = document.activeElement; const g = e?.closest("[data-slot=input-group]") ?? e?.parentElement; const c = getComputedStyle(g); return [e?.tagName, e?.matches(":focus-visible"), c.boxShadow, c.borderColor, c.outlineStyle] }))
console.log(await p.evaluate(() => [document.activeElement?.getAttribute('aria-label'), [...document.querySelectorAll('[aria-roledescription]')].map(e => e.getAttribute('aria-label')).join(' | ')]))
await p.screenshot({ path: out }); await b.close()
