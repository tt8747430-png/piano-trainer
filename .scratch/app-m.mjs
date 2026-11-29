import { chromium } from 'playwright'
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const p = await b.newPage({ viewport: { width: 402, height: 874 }, hasTouch: true })
await p.goto('http://localhost:5191/practice/chord-player'); await p.waitForTimeout(2500)
console.log(JSON.stringify(await p.evaluate(() => { const q = (s) => [...document.querySelectorAll('button')].filter(b => b.getAttribute('aria-label') === s || b.textContent.trim() === s).map(b => { const r = b.getBoundingClientRect(); return [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)] }); return { add: q('Add a chord'), sec: q('Add section'), verse: q('Verse settings') } })))
await b.close()
