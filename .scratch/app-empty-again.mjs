import { chromium } from 'playwright'
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const p = await b.newPage({ viewport: { width: 402, height: 874 }, hasTouch: true })
await p.goto('http://localhost:5191/practice/chord-player'); await p.waitForTimeout(2500)
await p.getByRole('button', { name: /^Add a chord to/ }).first().click(); await p.waitForTimeout(800)
await p.getByRole('button', { name: /^Delete/ }).first().click(); await p.waitForTimeout(800)
const r = await p.getByRole('button', { name: /^Add a chord to/ }).first().boundingBox(); console.log('plus', JSON.stringify(r), await p.getByRole('button', { name: /^Add a chord to/ }).first().innerText())
await p.screenshot({ path: process.argv[2] }); await b.close()
