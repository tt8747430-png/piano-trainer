import { chromium } from 'playwright'
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const p = await b.newPage({ viewport: { width: 402, height: 874 } })
await p.goto('http://localhost:5191/practice/chord-player'); await p.waitForTimeout(2500)
await p.getByRole('button', { name: /^Menu$/ }).focus(); await p.keyboard.press('Enter'); await p.waitForTimeout(700)
const name = () => p.evaluate(() => { const a = document.activeElement; const attrs = [...a.attributes].map(x => x.name + '=' + x.value.slice(0, 20)).join(' '); return a.tagName + '{' + attrs + '} ' + (a.getAttribute('aria-label') || a.textContent.trim().slice(0, 20)) })
const seen = [await name()]
for (let i = 0; i < 12; i++) { await p.keyboard.press('Tab'); await p.waitForTimeout(150); seen.push(await name()) }
console.log(seen.slice(8).join('\n'))
await p.keyboard.press('Shift+Tab'); await p.waitForTimeout(150); await p.keyboard.press('Enter'); await p.waitForTimeout(700); console.log('page:', await name())
await p.keyboard.press('Escape'); await p.waitForTimeout(700); console.log('esc1:', await name())
await p.keyboard.press('Escape'); await p.waitForTimeout(700); console.log('esc2:', await name())
await b.close()
