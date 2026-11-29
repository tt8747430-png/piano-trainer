import { chromium } from 'playwright'; import { readFileSync } from 'fs'
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const p = await b.newPage({ viewport: { width: 402, height: 874 }, hasTouch: true })
await p.goto('http://localhost:5191/practice/chord-player'); await p.waitForTimeout(2500)
await p.getByRole('button', { name: /^Chord sheet/ }).first().click(); await p.waitForTimeout(600)
await p.getByRole('menuitem', { name: /All chord sheets/ }).click(); await p.waitForTimeout(900)
await p.getByText('Twinkle, Twinkle, Little Star').first().click(); await p.waitForTimeout(1500)
console.log(await p.evaluate(readFileSync(process.argv[2], 'utf8'))); await b.close()
