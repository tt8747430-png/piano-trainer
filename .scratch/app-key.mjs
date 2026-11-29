import { chromium } from 'playwright'
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const p = await b.newPage({ viewport: { width: 1710, height: 904 } })
await p.goto('http://localhost:5191/practice/chord-player'); await p.waitForTimeout(2500)
await p.getByRole('button', { name: /^Key/ }).first().click(); await p.waitForTimeout(500)
for (const r of ['D♭', 'F♯', 'A♭', 'C']) { await p.getByRole('radio', { name: r }).click(); await p.waitForTimeout(400); console.log(r, '->', await p.getByRole('button', { name: /^Key/ }).first().textContent(), '| checked:', await p.locator('[role=radio][aria-checked=true]').textContent()) }
await b.close()
