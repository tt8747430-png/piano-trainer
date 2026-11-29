import { chromium } from 'playwright'
const out = process.argv[2]
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const p = await b.newPage({ viewport: { width: 852, height: 393 }, hasTouch: true })
await p.goto('http://localhost:5191/practice/chord-player'); await p.waitForTimeout(2500)
let i = 0; const shot = async () => { await p.waitForTimeout(700); await p.screenshot({ path: `${out}-${i++}.png` }) }
await p.getByRole('button', { name: /^Add a chord/ }).first().click(); await shot()
await p.getByRole('button', { name: /^F$/ }).first().click().catch(e => console.log('noF', e.message.slice(0,80))); await shot()
await p.getByRole('button', { name: /^Done$/ }).first().click().catch(()=>{}); await shot()
await p.getByRole('button', { name: /^Add a chord/ }).first().click(); await p.waitForTimeout(500); await p.getByRole('button', { name: /^Done$/ }).first().click().catch(()=>{}); await shot()
await b.close()
