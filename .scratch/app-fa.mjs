import { chromium } from 'playwright'
const [W,H]=process.argv[2].split('x').map(Number)
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const p = await b.newPage({ viewport: { width: W, height: H }, hasTouch: W<800 })
await p.goto('http://localhost:5191/practice/chord-player'); await p.waitForTimeout(2500)
if (W<800) { await p.getByRole('button', { name: /^Menu/ }).first().click(); await p.waitForTimeout(800); console.log(await p.evaluate(()=>[...document.querySelectorAll('[role=dialog] button')].map(b=>b.textContent.trim().slice(0,14)).join('|'))) }
else { await p.getByRole('button', { name: /^Chord sheet/ }).first().click(); await p.waitForTimeout(600); console.log(await p.evaluate(()=>[...document.querySelectorAll('[role=menuitem],[role=menuitemcheckbox]')].map(b=>b.textContent.trim().slice(0,16)).join('|'))) }
await b.close()
