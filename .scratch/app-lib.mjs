import { chromium } from 'playwright'; import { readFileSync } from 'fs'
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const p = await b.newPage({ viewport: { width: 1710, height: 904 } })
await p.goto('http://localhost:5191/practice/chord-player'); await p.waitForTimeout(2500)
for (const n of ['Blues in F', 'My verse and chorus']) {
  await p.locator('[aria-label*="open another chord sheet"]').first().click(); await p.waitForTimeout(400)
  const s = p.locator('text=Save as my chord sheet…'); if (await s.count()) { await s.click() } else { await p.locator('text=New sheet').click(); await p.waitForTimeout(500); await p.locator('[aria-label*="open another chord sheet"]').first().click(); await p.waitForTimeout(400); await p.locator('text=Save as my chord sheet…').click() }
  await p.waitForTimeout(500); await p.keyboard.press('Control+A'); await p.keyboard.type(n); await p.keyboard.press('Enter'); await p.waitForTimeout(800)
}
await p.locator('[aria-label*="open another chord sheet"]').first().click(); await p.waitForTimeout(400); await p.locator('text=All chord sheets').click(); await p.waitForTimeout(700)
console.log(await p.evaluate(readFileSync(process.argv[2], 'utf8'))); await p.screenshot({ path: process.argv[3] }); await b.close()
