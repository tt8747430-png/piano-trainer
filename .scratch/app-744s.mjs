import { chromium } from 'playwright'
const out = process.argv[2]
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const p = await b.newPage({ viewport: { width: 744, height: 1133 }, hasTouch: true })
await p.goto('http://localhost:5191/practice/chord-player'); await p.waitForTimeout(2500)
const shot = async (n) => { await p.waitForTimeout(700); await p.screenshot({ path: out + '-' + n + '.png' }) }
await p.getByRole('button', { name: /^Playback options/ }).first().click(); await shot('opts')
await p.keyboard.press('Escape'); await p.waitForTimeout(500)
await p.getByRole('button', { name: /^Menu/ }).first().click(); await shot('menu')
await p.getByRole('button', { name: /^Tempo/ }).first().click().catch(() => p.getByText('Tempo').first().click()); await shot('tempo')
await b.close()
