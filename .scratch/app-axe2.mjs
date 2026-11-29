import { chromium } from 'playwright'
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const p = await b.newPage({ viewport: { width: 1710, height: 904 } })
await p.goto('http://localhost:5191/practice/chord-player'); await p.waitForTimeout(2500)
console.log(await p.evaluate(() => { const e = document.getElementById('base-ui-_r_6_'); return e ? [e.tagName, e.getAttribute('aria-label'), e.textContent.trim().slice(0, 80), e.outerHTML.slice(0, 300)].join(' || ') : 'none' }))
await b.close()
