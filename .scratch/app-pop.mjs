import { chromium } from 'playwright'
const [out, size, name] = process.argv.slice(2); const [W, H] = size.split('x').map(Number)
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const p = await b.newPage({ viewport: { width: W, height: H } })
await p.goto('http://localhost:5191/practice/chord-player'); await p.waitForTimeout(2500)
await p.getByRole('button', { name: new RegExp('^' + name) }).first().click(); await p.waitForTimeout(800)
await p.screenshot({ path: out }); await b.close()
