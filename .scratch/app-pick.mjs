import { chromium } from 'playwright'
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const p = await b.newPage({ viewport: { width: 402, height: 874 }, hasTouch: true })
await p.goto('http://localhost:5191/practice/chord-player'); await p.waitForTimeout(2500)
await p.getByRole('button', { name: /^Chord sheet/ }).first().click(); await p.waitForTimeout(600)
await p.getByRole('menuitem', { name: /All chord sheets/ }).first().click(); await p.waitForTimeout(900)
await p.getByText('Twinkle').first().click(); await p.waitForTimeout(1500)
const tiles = p.locator('[aria-roledescription]'); await tiles.nth(2).click(); await p.waitForTimeout(500)
console.log(await p.evaluate(() => { const t = [...document.querySelectorAll('[aria-roledescription]')]; const a = t[2].closest('li').getBoundingClientRect(), b = t[3].closest('li').getBoundingClientRect(); const h = [...t[2].closest('li').querySelectorAll('*')].map(e => e.getBoundingClientRect()).filter(r => r.right > a.right - 1).map(r => [Math.round(r.left), Math.round(r.right)]); return JSON.stringify({ a: [a.left, a.right], b: [b.left, b.right], h }) }))
await p.screenshot({ path: process.argv[2] }); await b.close()
