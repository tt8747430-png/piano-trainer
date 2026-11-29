import { chromium } from 'playwright'
const [size] = process.argv.slice(2); const [w, h] = size.split('x').map(Number)
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const p = await b.newPage({ viewport: { width: w, height: h }, hasTouch: true })
await p.goto('http://localhost:5191/practice/chord-player'); await p.waitForTimeout(2500)
await p.getByRole('button', { name: /^Add a chord to/ }).first().click(); await p.waitForTimeout(1500)
console.log(await p.evaluate(() => { let e = document.querySelector('ol [aria-roledescription]'); const o = []; while (e) { const c = getComputedStyle(e); if (/(auto|scroll)/.test(c.overflowY) || e.tagName==='MAIN') o.push([e.tagName, e.className.slice(0,80), c.overflowY, e.scrollHeight, e.clientHeight, e.scrollTop, Math.round(e.getBoundingClientRect().top)].join(' | ')); e = e.parentElement } return o }))
await b.close()
