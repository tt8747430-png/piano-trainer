import { chromium } from 'playwright'
const [W, H] = process.argv[3].split('x').map(Number)
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' })
const p = await b.newPage({ viewport: { width: W, height: H }, hasTouch: true })
await p.goto('http://localhost:5191/practice/chord-player'); await p.waitForTimeout(2500)
await p.getByRole('button', { name: /^Chord sheet:/ }).first().click(); await p.waitForTimeout(600)
await p.getByRole('menuitem', { name: /All chord sheets/ }).click(); await p.waitForTimeout(900)
if (process.env.CHIP) { await p.getByText(process.env.CHIP, { exact: true }).first().click(); await p.waitForTimeout(700) }
await p.getByText(process.argv[4] || 'Twinkle, Twinkle, Little Star').first().click(); await p.waitForTimeout(1500)
if (process.env.MENU) { await p.getByRole('button', { name: /^Menu/ }).first().click(); await p.waitForTimeout(800) }
await p.screenshot({ path: process.argv[2] }); await b.close()
