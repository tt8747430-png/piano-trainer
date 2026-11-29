import { chromium } from 'playwright'
const [out, size] = process.argv.slice(2); const [w, h] = size.split('x').map(Number)
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const p = await b.newPage({ viewport: { width: w, height: h }, hasTouch: true })
await p.goto('http://localhost:5191/practice/chord-player'); await p.waitForTimeout(2500)
await p.locator('button[aria-label="Menu"]').click(); await p.waitForTimeout(600)
await p.locator('button:has-text("MIDI")').first().click(); await p.waitForTimeout(600)
await p.getByRole('switch').first().click(); await p.waitForTimeout(400)
await p.keyboard.press('Escape'); await p.waitForTimeout(800)
if (process.env.FULL) { await p.locator("button[aria-label=Full]").first().click(); await p.waitForTimeout(700) }
if (process.env.TILE) { await p.locator("[aria-label*=\"Add a chord to\"]").first().click(); await p.waitForTimeout(900) }
if (process.env.EVAL) console.log(await p.evaluate(process.env.EVAL))
await p.screenshot({ path: out }); await b.close()
