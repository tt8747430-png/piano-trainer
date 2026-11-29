import { chromium } from 'playwright'
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const p = await b.newPage({ viewport: { width: 1710, height: 904 } })
await p.goto('http://localhost:5191/practice/chord-player'); await p.waitForTimeout(2500)
const names = async () => p.evaluate(() => [...document.querySelectorAll('ol [aria-roledescription]')].map(e => e.getAttribute('aria-label').split(',')[0]).join(' '))
const at = async () => p.evaluate(() => document.activeElement?.getAttribute('aria-label'))
await p.getByRole('button', { name: /^Add a chord to/ }).first().focus()
for (const s of ['G', 'Em', 'C']) { await p.keyboard.type(s, { delay: 50 }); await p.waitForTimeout(250); await p.keyboard.press('Enter'); await p.waitForTimeout(350) }
console.log('typed', await names()); await p.keyboard.press('ArrowLeft'); await p.waitForTimeout(150); console.log('focus', await at())
await p.keyboard.press('Backspace'); await p.waitForTimeout(500); console.log('bksp', await names(), '| focus', await at(), '| toast', await p.locator('[data-sonner-toast], [role=status]').first().innerText().catch(() => '-'))
await p.keyboard.press('Meta+z'); await p.keyboard.press('Control+z'); await p.waitForTimeout(400); console.log('undo', await names())
await p.keyboard.press('Control+Shift+z'); await p.waitForTimeout(400); console.log('redo', await names())
await b.close()
