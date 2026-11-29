import { chromium } from 'playwright'
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const p = await b.newPage({ viewport: { width: 1710, height: 904 } })
await p.goto('http://localhost:5191/practice/chord-player'); await p.waitForTimeout(2500)
const at = async () => p.evaluate(() => document.activeElement?.getAttribute('aria-label') ?? document.activeElement?.tagName)
await p.getByRole('button', { name: /^Add section/ }).click(); await p.waitForTimeout(500)
await p.getByRole('button', { name: /^Add section/ }).click(); await p.waitForTimeout(500)
const del = p.getByRole('button', { name: /^Delete Verse/ }).nth(1); await del.focus(); await p.keyboard.press('Enter'); await p.waitForTimeout(600)
console.log('after Delete section →', await at(), '| sections', await p.getByRole('button', { name: /^Delete Verse/ }).count())
await b.close()
