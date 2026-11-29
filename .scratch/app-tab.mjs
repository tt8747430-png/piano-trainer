import { chromium } from 'playwright'
const [size, n] = process.argv.slice(2); const [w, h] = size.split('x').map(Number)
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const p = await b.newPage({ viewport: { width: w, height: h } })
await p.goto('http://localhost:5191/practice/chord-player'); await p.waitForTimeout(2500)
const out = []
for (let i = 0; i < Number(n); i++) { await p.keyboard.press('Tab'); out.push(await p.evaluate(() => { const e = document.activeElement; const r = e.getBoundingClientRect(); return (e.getAttribute('aria-label') || e.textContent.trim().slice(0, 18)) + '@' + Math.round(r.x) + ',' + Math.round(r.y) })) }
console.log(out.join(' | ')); await b.close()
