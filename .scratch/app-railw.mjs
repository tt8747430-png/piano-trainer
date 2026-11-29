import { chromium } from 'playwright'
const [out, size, place, follow] = process.argv.slice(2); const [W, H] = size.split('x').map(Number)
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const p = await b.newPage({ viewport: { width: W, height: H }, hasTouch: true })
await p.goto('http://localhost:5191/practice/chord-player'); await p.waitForTimeout(2500)
await p.locator('[role=tablist]').getByText(place, { exact: true }).first().click(); await p.waitForTimeout(700)
if (follow) { await p.getByRole('switch', { name: /Follow a MIDI arranger/ }).first().click(); await p.waitForTimeout(700) }
await p.screenshot({ path: out }); await b.close()
