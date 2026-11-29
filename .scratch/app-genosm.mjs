import { chromium } from 'playwright'
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const p = await b.newPage({ viewport: { width: 1710, height: 904 } })
await p.goto('http://localhost:5191/practice/chord-player'); await p.waitForTimeout(2500)
await p.getByRole('tab', { name: /Genos/ }).first().click(); await p.waitForTimeout(500)
await p.getByRole('switch', { name: /Follow/ }).first().click(); await p.waitForTimeout(700)
console.log(await p.evaluate(() => { const r = []; for (const t of ['MIDI access was blocked', 'Main', 'Intro', 'Ending/rit.', 'Pop 1']) { const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n; while (n = w.nextNode()) if (n.textContent.trim().startsWith(t)) { const g = n.parentElement.getBoundingClientRect(); r.push(t + ' ' + Math.round(g.top) + '-' + Math.round(g.bottom) + ' fs' + getComputedStyle(n.parentElement).fontSize); break } } const lamps = [...document.querySelectorAll('button')].filter(x => /^(A|I)$/.test(x.textContent.trim())).map(x => { const g = x.getBoundingClientRect(); return x.textContent + ' ' + Math.round(g.top) + '-' + Math.round(g.bottom) }); return r.concat(lamps).join('\n') }))
await b.close()
