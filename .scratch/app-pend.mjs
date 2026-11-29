import { chromium } from 'playwright'
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const p = await b.newPage({ viewport: { width: 402, height: 874 }, hasTouch: true })
await p.goto('http://localhost:5191/practice/chord-player'); await p.waitForTimeout(2500)
await p.getByRole('button', { name: /^Chord sheet/ }).first().click(); await p.waitForTimeout(600)
await p.getByRole('menuitem', { name: /All chord sheets/ }).click(); await p.waitForTimeout(900)
if (process.env.CHIP) { await p.getByText(process.env.CHIP, { exact: true }).first().click(); await p.waitForTimeout(700) }
await p.getByText(process.argv[3] || 'Twinkle, Twinkle, Little Star').first().click(); await p.waitForTimeout(1500)
console.log(await p.evaluate(() => { const s=[...document.querySelectorAll('*')].filter(e=>{const c=getComputedStyle(e);return /auto|scroll/.test(c.overflowY)&&e.scrollHeight>e.clientHeight+4}); s.forEach(e=>e.scrollTop=1e5); const k=document.querySelector('[aria-label="Keyboard"]')?.getBoundingClientRect(); const last=[...document.querySelectorAll('button')].filter(x=>/Add section/.test(x.textContent)).pop()?.getBoundingClientRect(); return JSON.stringify({n:s.length,keysTop:k?.top,addBottom:last?.bottom}) }))
await p.waitForTimeout(400); await p.screenshot({ path: process.argv[2] }); await b.close()
