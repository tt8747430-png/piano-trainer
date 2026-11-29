import { chromium } from 'playwright'
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' })
for (const [w,h] of [[744,1133],[1710,984]]) { const p = await b.newPage({ viewport: { width: w, height: h }, hasTouch: w < 1000 })
await p.goto('http://localhost:5191/practice/metronome'); await p.waitForTimeout(2500)
await p.screenshot({ path: process.argv[2] + '-' + w + '.png' }); await p.close() }
await b.close()
