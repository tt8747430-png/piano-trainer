import { chromium } from 'playwright'
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const p = await b.newPage({ viewport: { width: 1710, height: 984 } })
await p.goto('http://localhost:5191/practice/chord-player'); await p.waitForTimeout(2500)
await p.getByRole('button', { name: 'Verse settings' }).click(); await p.waitForTimeout(800)
await p.mouse.move(1000, 700); await p.waitForTimeout(300)
console.log(await p.evaluate(()=>{const t=document.querySelector('[aria-label="Verse settings"]').getBoundingClientRect();const d=[...document.querySelectorAll('[role=dialog]')].pop().getBoundingClientRect();return JSON.stringify({pill:[t.left,t.bottom],pop:[d.left,d.top,d.width,d.height],bg:getComputedStyle(document.querySelector('[aria-label="Verse settings"]')).backgroundColor})}))
await b.close()
