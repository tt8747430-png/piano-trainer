import { chromium } from 'playwright'
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const p = await b.newPage({ viewport: { width: 1710, height: 984 } })
await p.goto('http://localhost:5191/practice/chord-player'); await p.waitForTimeout(2500)
const el = p.locator('nav, [role=tablist], aside').getByText(process.argv[3], { exact: true }).first()
console.log(await el.evaluate(e => e.closest('button,[role=tab],a')?.outerHTML.slice(0, 160)))
await el.click(); await p.waitForTimeout(800); await p.screenshot({ path: process.argv[2] }); await b.close()
