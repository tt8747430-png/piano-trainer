import { chromium } from 'playwright'; import { readFileSync } from 'fs'
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const p = await b.newPage({ viewport: { width: 1710, height: 984 } })
await p.goto('http://localhost:5191/practice/chord-player'); await p.waitForTimeout(2500)
await p.getByText(process.argv[3], { exact: true }).first().click(); await p.waitForTimeout(600); if (process.argv[5]) { await p.getByRole(process.argv[6] || 'switch', { name: new RegExp(process.argv[5]) }).first().click(); await p.waitForTimeout(600) }
console.log(await p.evaluate(readFileSync(process.argv[2], 'utf8'))); await p.screenshot({ path: process.argv[4] }); await b.close()
