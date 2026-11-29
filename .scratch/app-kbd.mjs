import { chromium } from 'playwright'
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const p = await b.newPage({ viewport: { width: 1710, height: 984 } })
await p.goto('http://localhost:5191/practice/chord-player'); await p.waitForTimeout(2500)
console.log(await p.evaluate(() => JSON.stringify([...document.querySelectorAll('[role=group][aria-label=Keyboard]')].map(g => { const r = g.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height, keys: g.querySelectorAll('button').length, vis: getComputedStyle(g).visibility, closest: g.closest('[role=dialog],[aria-hidden=true],[inert]')?.outerHTML.slice(0, 120) } }))))
await b.close()
