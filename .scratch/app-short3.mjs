import { chromium } from 'playwright'
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const p = await b.newPage({ viewport: { width: 393, height: 695 }, hasTouch: true })
await p.goto('http://localhost:5191/practice/chord-player'); await p.waitForTimeout(2500)
await p.getByRole('button', { name: /^Add a chord to/ }).first().click(); await p.waitForTimeout(1500)
console.log(await p.evaluate(() => { const tile = document.querySelector('ol [aria-roledescription]'); const sheet = document.querySelector('[role=dialog][data-swipe-direction=down]'); const chart = tile.closest('main'); const sheetTop = innerHeight - parseFloat(getComputedStyle(sheet).bottom) - sheet.offsetHeight; const m = chart.getBoundingClientRect().bottom - sheetTop + 16; tile.style.scrollMarginBottom = m + 'px'; tile.scrollIntoView({ block: 'nearest', behavior: 'instant' }); return { sheetTop, m, ch: chart.clientHeight, top: chart.getBoundingClientRect().top, st: chart.scrollTop, tile: tile.getBoundingClientRect().top } }))
await b.close()
