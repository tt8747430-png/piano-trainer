import { chromium } from 'playwright'
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const p = await b.newPage({ viewport: { width: 1710, height: 904 } })
await p.goto('http://localhost:5191/practice/chord-player'); await p.waitForTimeout(2500)
const at = async () => p.evaluate(() => document.activeElement?.getAttribute('aria-label') ?? document.activeElement?.tagName)
await p.getByRole('button', { name: /^Add a chord to/ }).first().focus()
for (const s of ['G', 'Em', 'C', 'D']) { await p.keyboard.type(s, { delay: 50 }); await p.waitForTimeout(250); await p.keyboard.press('Enter'); await p.waitForTimeout(350) }
await p.keyboard.press('ArrowLeft'); await p.keyboard.press('ArrowLeft'); await p.keyboard.press('ArrowLeft'); await p.waitForTimeout(150); console.log('on', await at())
await p.keyboard.press('Backspace'); await p.waitForTimeout(400); console.log('bksp middle →', await at())
await p.keyboard.press('Enter'); await p.waitForTimeout(700); await p.getByRole('button', { name: /^Delete/ }).last().click(); await p.waitForTimeout(700); console.log('sheet Delete →', await at())
await b.close()
