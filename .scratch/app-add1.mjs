import { chromium } from 'playwright'
const [W,H]=process.argv[3].split('x').map(Number)
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const p = await b.newPage({ viewport: { width: W, height: H }, hasTouch: W < 800 })
await p.goto('http://localhost:5191/practice/chord-player'); await p.waitForTimeout(2500)
await p.getByRole('button', { name: /^Add a chord to/ }).first().click(); await p.waitForTimeout(900)

await p.screenshot({ path: process.argv[2] })
console.log(await p.evaluate(()=>[...document.querySelectorAll('[role=alert]')].map(e=>e.textContent).join('|')))
await p.getByRole('button', { name: /^Shorter/ }).first().click(); await p.waitForTimeout(400)
console.log('after:', await p.evaluate(()=>[...document.querySelectorAll('[role=alert]')].map(e=>e.textContent).join('|')))
await b.close()
