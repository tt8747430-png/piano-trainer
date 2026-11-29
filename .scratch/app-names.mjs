import { chromium } from 'playwright'
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const p = await b.newPage({ viewport: { width: 1710, height: 984 } })
await p.goto('http://localhost:5191/practice/chord-player'); await p.waitForTimeout(2500)
console.log(await p.evaluate(() => [...document.querySelectorAll('button')].filter(e => e.getBoundingClientRect().y < 140 && e.getBoundingClientRect().width).map(e => `${Math.round(e.getBoundingClientRect().x)}:${e.getAttribute('aria-label') || e.textContent.trim()}`).join(' | ')))
await b.close()
