import { chromium } from 'playwright'
const [out, size] = process.argv.slice(2); const [w, h] = size.split('x').map(Number)
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const p = await b.newPage({ viewport: { width: w, height: h }, hasTouch: true })
await p.goto('http://localhost:5191/practice/chord-player'); await p.waitForTimeout(2500)
await p.locator('[aria-label*="open another chord sheet"]').first().click(); await p.waitForTimeout(500)
await p.locator('text=All chord sheets').click(); await p.waitForTimeout(900)
await p.screenshot({ path: out + '-a.png' })
await p.mouse.wheel(0, 600); await p.locator('body').evaluate(() => document.querySelectorAll('[data-slot=sheet-content] *').forEach(e => { if (e.scrollHeight > e.clientHeight + 4 && getComputedStyle(e).overflowY !== 'visible') e.scrollTop = 900 })); await p.waitForTimeout(400)
await p.screenshot({ path: out + '-b.png' }); await b.close()
