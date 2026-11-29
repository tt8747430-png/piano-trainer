import { chromium } from 'playwright'
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const p = await b.newPage({ viewport: { width: 1710, height: 984 } })
await p.goto('http://localhost:5191/practice/chord-player'); await p.waitForTimeout(2500)
for (const n of ['Styles','Chart']) { await p.locator('[role=tab]').filter({ hasText: n }).first().click(); await p.waitForTimeout(700)
console.log(await p.evaluate(process.argv[2])) }
await b.close()
