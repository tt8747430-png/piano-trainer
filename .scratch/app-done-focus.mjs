import { chromium } from 'playwright'
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const p = await b.newPage({ viewport: { width: 402, height: 874 } })
await p.goto('http://localhost:5191/practice/chord-player'); await p.waitForTimeout(2500)
await p.getByRole('button', { name: /^Add a chord to/ }).first().focus(); await p.keyboard.press('Enter'); await p.waitForTimeout(900)
const at = async (l) => console.log(l, await p.evaluate(() => document.activeElement?.getAttribute('aria-label') ?? document.activeElement?.textContent?.slice(0, 30)))
await at('open'); await p.keyboard.press('Escape'); await p.waitForTimeout(700); await at('after Esc')
await p.keyboard.press('Enter'); await p.waitForTimeout(900); await at('Enter again'); await p.getByRole('button', { name: 'Done' }).click(); await p.waitForTimeout(700); await at('after Done')
await b.close()
