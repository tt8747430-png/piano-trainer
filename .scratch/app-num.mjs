import { chromium } from 'playwright'
const out = process.argv[2]
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const p = await b.newPage({ viewport: { width: 402, height: 874 }, hasTouch: true })
await p.goto('http://localhost:5191/practice/chord-player'); await p.waitForTimeout(2500)
await p.getByRole('button', { name: /^Chord sheet/ }).first().click(); await p.waitForTimeout(600)
await p.getByRole('menuitem', { name: /All chord sheets/ }).first().click(); await p.waitForTimeout(900)
await p.getByText(process.argv[3] || 'Twinkle').first().click(); await p.waitForTimeout(1500)
for (const w of ['Numerals','Nashville']) {
await p.getByRole('button', { name: /^Menu/ }).first().click(); await p.waitForTimeout(600)
await p.getByText('Chart', { exact: true }).first().click(); await p.waitForTimeout(600)
await p.getByRole('radio', { name: w }).first().click().catch(async () => p.getByText(w, { exact: true }).first().click()); await p.waitForTimeout(400)
await p.getByRole('button', { name: /^Done$/ }).first().click(); await p.waitForTimeout(900)
await p.screenshot({ path: `${out}-${w}.png` }) }
await b.close()
