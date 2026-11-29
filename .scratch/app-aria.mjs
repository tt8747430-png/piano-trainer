import { chromium } from 'playwright'
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const p = await b.newPage({ viewport: { width: 1710, height: 904 } })
await p.goto('http://localhost:5191/practice/chord-player'); await p.waitForTimeout(2500)
for (const n of process.argv.slice(2)) { await p.getByRole('button', { name: new RegExp('^' + n) }).first().click(); await p.waitForTimeout(700) }
console.log(await p.getByRole('dialog').last().ariaSnapshot()); await b.close()
