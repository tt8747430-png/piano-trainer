import { chromium } from 'playwright'
const [out, size, mode] = process.argv.slice(2); const [W, H] = size.split('x').map(Number)
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const p = await b.newPage({ viewport: { width: W, height: H }, hasTouch: W < 1000 })
await p.goto('http://localhost:5191/practice/chord-player'); await p.waitForTimeout(2500)
const name = p.getByRole('button', { name: /^Chord sheet/ }).first()
await name.click(); await p.waitForTimeout(600)
await p.getByRole('menuitem', { name: /All chord sheets/ }).first().click(); await p.waitForTimeout(900)
await p.getByText(process.env.SHELF ?? 'Hymns', { exact: true }).first().click(); await p.waitForTimeout(600)
await p.getByText(process.env.SONG ?? 'Amazing Grace').first().click(); await p.waitForTimeout(1500)
if (W >= 1024) { await p.getByRole('tab', { name: 'Chart' }).click() } else { await p.getByRole('button', { name: /menu/i }).last().click(); await p.waitForTimeout(500); await p.getByText('Chart', { exact: true }).first().click() }
await p.waitForTimeout(600)
await p.getByRole('radio', { name: mode }).first().click(); await p.waitForTimeout(600)
if (W < 1024) { await p.getByRole('button', { name: 'Done' }).first().click().catch(() => {}); await p.waitForTimeout(600) }
await p.evaluate(() => { window.print = () => {} }); await p.getByRole("button", { name: /^Chord sheet/ }).first().click(); await p.waitForTimeout(500); await p.getByRole("menuitem", { name: "Print" }).click(); await p.waitForTimeout(1500); await p.emulateMedia({ media: "print" }); await p.screenshot({ path: out, fullPage: true }); await b.close()
