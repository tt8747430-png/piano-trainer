import { chromium } from 'playwright'
const [out, size] = process.argv.slice(2); const [W, H] = size.split('x').map(Number)
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const p = await b.newPage({ viewport: { width: W, height: H }, hasTouch: true })
await p.goto('http://localhost:5191/practice/chord-player'); await p.waitForTimeout(2500)
await p.locator('[role=tablist]').getByText('Genos', { exact: true }).first().click(); await p.waitForTimeout(700)
await p.getByRole('switch', { name: /Follow a MIDI arranger/ }).first().click(); await p.waitForTimeout(700)
await p.locator('[role=tablist]').getByText('Styles', { exact: true }).first().click(); await p.waitForTimeout(900)
console.log(await p.evaluate(() => { let e = [...document.querySelectorAll('button')].find(e => e.textContent.trim() === 'A'); const out = []; while (e && out.length < 7) { const c = getComputedStyle(e); out.push(e.tagName + ' ' + c.position + ' ' + Math.round(e.getBoundingClientRect().top) + '-' + Math.round(e.getBoundingClientRect().bottom)); e = e.parentElement } return out }))
await p.screenshot({ path: out }); await b.close()
