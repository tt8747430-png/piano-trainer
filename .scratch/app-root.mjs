import { chromium } from 'playwright'
const [out, size] = process.argv.slice(2); const [w, h] = size.split('x').map(Number)
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const p = await b.newPage({ viewport: { width: w, height: h }, hasTouch: true })
await p.goto('http://localhost:5191/practice/chord-player'); await p.waitForTimeout(2500)
await p.getByRole('button', { name: /^Add a chord to/ }).first().click(); await p.waitForTimeout(900)
await p.getByRole('button', { name: /^Root/ }).first().click(); await p.waitForTimeout(800)
await p.screenshot({ path: out }); await b.close()
