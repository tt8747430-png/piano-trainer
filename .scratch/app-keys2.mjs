import { chromium } from 'playwright'
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const p = await b.newPage({ viewport: { width: 402, height: 874 }, hasTouch: true })
await p.goto('http://localhost:5191/practice/chord-player'); await p.waitForTimeout(2500)
await p.getByRole('button', { name: /^Chord sheet/ }).first().click(); await p.waitForTimeout(600)
await p.getByRole('menuitem', { name: /All chord sheets/ }).first().click(); await p.waitForTimeout(900)
await p.getByText('Twinkle').first().click(); await p.waitForTimeout(1500)
const keys = () => p.evaluate(() => [...document.querySelectorAll('[role=group][aria-label=Keyboard] button')].map(k => { const f = k.querySelector('*') ; return [k.getAttribute('aria-label'), getComputedStyle(k).backgroundColor, getComputedStyle(k).backgroundImage.slice(0,60)] }).filter(x => !/rgb\(25[0-9], 25[0-9]/.test(x[1]) && !/rgb\((5[0-9]|4[0-9]), /.test(x[1])).slice(0, 8))
console.log('rest', JSON.stringify(await keys()))
await p.getByRole('button', { name: /^Play$/ }).first().click(); await p.waitForTimeout(2600)
for (let i = 0; i < 8; i++) { await p.waitForTimeout(400); console.log('play', i, JSON.stringify((await keys()).map(k => k[0] + ' ' + k[1].slice(0, 22) + ' ' + k[2].slice(48, 54)))) }
await p.screenshot({ path: process.argv[2] }); await b.close()
