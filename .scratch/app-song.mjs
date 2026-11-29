import { chromium } from 'playwright'
const [out, size, song] = process.argv.slice(2); const [w, h] = size.split('x').map(Number)
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const p = await b.newPage({ viewport: { width: w, height: h }, hasTouch: true })
await p.goto('http://localhost:5191/practice/chord-player'); await p.waitForTimeout(2500)
await p.locator('[aria-label*="open another chord sheet"]').first().click(); await p.waitForTimeout(500)
await p.locator('text=All chord sheets').click(); await p.waitForTimeout(900)
await p.getByText(song || "Twinkle", { exact: false }).first().scrollIntoViewIfNeeded(); await p.getByText(song || "Twinkle", { exact: false }).first().click(); await p.waitForTimeout(1200)
if (process.env.PLAY) { await p.getByRole('button', { name: /^Play/ }).first().click(); await p.waitForTimeout(Number(process.env.PLAY)) }
if (process.env.EVAL) console.log(await p.evaluate(process.env.EVAL))
await p.screenshot({ path: out }); await b.close()
