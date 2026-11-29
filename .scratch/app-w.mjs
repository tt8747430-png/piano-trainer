import { chromium } from 'playwright'
const [W, H] = process.argv[3].split('x').map(Number)
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const p = await b.newPage({ viewport: { width: W, height: H }, hasTouch: W < 1000 })
await p.goto('http://localhost:5191/practice/chord-player'); await p.waitForTimeout(2500)
const name = p.getByRole('button', { name: /^Chord sheet/ }).first()
if (await name.count()) { await name.click() } else { await p.getByRole('button', { name: /^Menu/ }).first().click() }
await p.waitForTimeout(600)
await p.getByRole('menuitem', { name: /All chord sheets/ }).first().click().catch(async () => { await p.getByRole('button', { name: /All chord sheets/ }).first().click() })
await p.waitForTimeout(900)
await p.getByText(process.argv[4] || 'Amazing Grace').first().click(); await p.waitForTimeout(1500)
await p.screenshot({ path: process.argv[2] })
for (const s of process.argv.slice(5)) { await p.getByRole('button', { name: new RegExp(s) }).first().click(); await p.waitForTimeout(800); await p.screenshot({ path: process.argv[2].replace('.png', '-' + s.replace(/\W/g, '') + '.png') }) }
await b.close()
