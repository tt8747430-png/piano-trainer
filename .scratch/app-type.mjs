import { chromium } from 'playwright'
const [size] = process.argv.slice(2); const [W, H] = size.split('x').map(Number)
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const p = await b.newPage({ viewport: { width: W, height: H } })
await p.goto('http://localhost:5191/practice/chord-player'); await p.waitForTimeout(2500)
await p.locator('[aria-label*="open another chord sheet"]').first().click(); await p.waitForTimeout(400)
await p.getByText('All chord sheets').click(); await p.waitForTimeout(700)
await p.getByText('Amazing Grace', { exact: true }).first().click().catch(async () => { await p.getByText('Hymns', { exact: true }).first().click(); await p.waitForTimeout(400); await p.getByText('Amazing Grace', { exact: true }).first().click() }); await p.waitForTimeout(1200)
console.log(JSON.stringify(await p.evaluate(() => { const m = {}; for (const e of document.querySelectorAll('body *')) { if (![...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) continue; const r = e.getBoundingClientRect(); if (!r.width || r.bottom < 0 || r.top > innerHeight) continue; const c = getComputedStyle(e); const k = c.fontSize + '/' + c.fontWeight; (m[k] ??= []).push(e.textContent.trim().slice(0, 14)) } return Object.fromEntries(Object.entries(m).map(([k, v]) => [k, v.length + ': ' + [...new Set(v)].slice(0, 5).join(' | ')])) })))
await b.close()
