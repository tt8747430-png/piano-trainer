import { chromium } from 'playwright'
const [size, n] = process.argv.slice(2); const [w, h] = size.split('x').map(Number)
const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'});const p=await b.newPage({viewport:{width:w,height:h}})
await p.goto('http://localhost:5191/practice/chord-player');await p.waitForTimeout(2500)
await p.locator('[aria-label*="open another chord sheet"]').first().click();await p.waitForTimeout(500)
await p.locator('text=All chord sheets').click();await p.waitForTimeout(900)
const more=p.locator('[role=dialog] button[aria-label$="more"], [role=dialog] button[aria-label*="More"]').first()
if (await more.count()) { const mb=await more.boundingBox(); await more.click(); await p.waitForTimeout(600); console.log('more', JSON.stringify(mb), await p.evaluate(()=>JSON.stringify([...document.querySelectorAll('[role=dialog],[role=menu]')].map(e=>{const r=e.getBoundingClientRect();return [e.getAttribute('role'),Math.round(r.x),Math.round(r.right),Math.round(r.y)]})))); await p.keyboard.press('Escape'); await p.waitForTimeout(400) }
await p.getByText('Twinkle').first().click();await p.waitForTimeout(1500)
const tile=p.locator('[aria-label*=" beat"]').nth(Number(n)); const tb=await tile.boundingBox(); await tile.click();await p.waitForTimeout(300);await tile.click();await p.waitForTimeout(900)
console.log('tile',JSON.stringify(tb),await p.evaluate(()=>JSON.stringify([...document.querySelectorAll('[role=dialog]')].map(e=>{const r=e.getBoundingClientRect();return [Math.round(r.x),Math.round(r.right),Math.round(r.y)]}))))
await b.close()
