import { chromium } from 'playwright'
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const p = await b.newPage({ viewport: { width: 1710, height: 904 }, acceptDownloads: true })
await p.goto('http://localhost:5191/practice/chord-player'); await p.waitForTimeout(2500)
const name = () => p.locator('[aria-label*="open another chord sheet"]').first()
await name().click(); await p.waitForTimeout(500); await p.locator('text=All chord sheets').click(); await p.waitForTimeout(900)
await p.getByText('Twinkle', { exact: false }).first().click(); await p.waitForTimeout(1500)
await name().focus(); await p.keyboard.press('Enter'); await p.waitForTimeout(500)
const f = () => p.evaluate(() => (document.activeElement?.innerText || document.activeElement?.getAttribute('aria-label') || '').split('\n')[0])
for (let i = 0; i < 14; i++) { const t = await f(); if (/^Export/.test(t)) break; await p.keyboard.press('ArrowDown'); await p.waitForTimeout(80) }
console.log('on', await f()); await p.keyboard.press('ArrowRight'); await p.waitForTimeout(400); console.log('sub', await f())
await p.keyboard.press('ArrowDown'); await p.keyboard.press('ArrowDown'); await p.waitForTimeout(150); console.log('pick', await f())
const dl = p.waitForEvent('download', { timeout: 20000 }); await p.keyboard.press('Enter'); console.log('file', (await dl).suggestedFilename(), 'focus after', await f())
await b.close()
