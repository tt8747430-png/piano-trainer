import { chromium } from 'playwright'; import { readFileSync } from 'fs'
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const p = await b.newPage({ viewport: { width: +(process.env.W || 1710), height: +(process.env.H || 904) } })
await p.goto('http://localhost:5191' + process.argv[3]); await p.waitForTimeout(2500)
for (const n of process.argv.slice(5)) { await p.getByRole('button', { name: new RegExp('^' + n) }).first().click(); await p.waitForTimeout(700) }
console.log(await p.evaluate(readFileSync(process.argv[2], 'utf8'))); await p.screenshot({ path: process.argv[4] }); await b.close()
