import { chromium } from 'playwright'
const [out, size, ...clicks] = process.argv.slice(2); const [w, h] = size.split('x').map(Number)
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: true }); const p = await c.newPage()
await p.goto('http://localhost:5191/practice/chord-player'); await p.waitForTimeout(2500); await c.setOffline(true); await p.waitForTimeout(500)
for (const k of clicks) { await p.locator(k).first().click(); await p.waitForTimeout(800) }
if (process.env.EVAL) console.log(await p.evaluate(process.env.EVAL))
await p.screenshot({ path: out }); await b.close()
