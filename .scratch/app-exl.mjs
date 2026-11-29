import { chromium } from 'playwright'
const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'});const p=await b.newPage({viewport:{width:1710,height:904}})
await p.goto('http://localhost:5191/practice/chord-player');await p.waitForTimeout(2500)
await p.locator('[aria-label*="open another chord sheet"]').first().click();await p.waitForTimeout(500)
await p.locator('text=All chord sheets').click();await p.waitForTimeout(900);await p.getByText('Twinkle').first().click();await p.waitForTimeout(1500)
await p.locator('[aria-label*="open another chord sheet"]').first().click();await p.waitForTimeout(500)
await p.getByRole('menuitem',{name:/Export/}).first().hover();await p.waitForTimeout(700)
console.log(await p.evaluate(()=>JSON.stringify([...document.querySelectorAll('[role=menu]')].map(m=>{const r=m.getBoundingClientRect();return [Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height),getComputedStyle(m).borderRadius,[...m.querySelectorAll('[role=menuitem]')].map(i=>i.textContent.trim().slice(0,14)+'@'+Math.round(i.getBoundingClientRect().height))]}))))
await p.screenshot({path:process.argv[2]});await b.close()
