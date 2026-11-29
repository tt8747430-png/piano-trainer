import { chromium } from 'playwright'
const [out, size] = process.argv.slice(2); const [W, H] = size.split('x').map(Number)
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const p = await b.newPage({ viewport: { width: W, height: H }, hasTouch: true })
await p.goto('http://localhost:5191/practice/chord-player'); await p.waitForTimeout(2500)
await p.getByRole('button', { name: /menu/i }).first().click(); await p.waitForTimeout(600)
await p.getByText('MIDI', { exact: true }).first().click(); await p.waitForTimeout(600)
await p.getByRole('switch', { name: /Follow a MIDI arranger/ }).first().click(); await p.waitForTimeout(500)
await p.getByRole('button', { name: 'Done' }).first().click(); await p.waitForTimeout(900)
console.log(await p.evaluate(() => { let e = [...document.querySelectorAll('button')].find(e => e.textContent.trim() === 'A'); const out = []; while (e && out.length < 8) { const c = getComputedStyle(e); out.push(e.tagName + ' ' + c.position + ' ' + c.overflowY + ' ' + Math.round(e.getBoundingClientRect().top)); e = e.parentElement } return out }))
if (process.env.CLICK) for (const n of process.env.CLICK.split("||")) { await p.getByRole("button", { name: new RegExp(n) }).first().click(); await p.waitForTimeout(700) }
if (process.env.EVAL) console.log(await p.evaluate(process.env.EVAL))
await p.screenshot({ path: out }); await b.close()
