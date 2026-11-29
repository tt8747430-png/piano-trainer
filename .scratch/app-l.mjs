import { chromium } from 'playwright'
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' })
const p = await b.newPage({ viewport: { width: 1710, height: 984 } })
await p.goto('http://localhost:5191/practice/chord-player'); await p.waitForTimeout(2500)
for (const n of process.argv.slice(3)) { await p.getByRole('button', { name: new RegExp('^' + n) }).first().click(); await p.waitForTimeout(700) }
await p.screenshot({ path: process.argv[2] }); await b.close()
