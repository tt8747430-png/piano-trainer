import { chromium } from 'playwright'
const [size] = process.argv.slice(2); const [w, h] = size.split('x').map(Number)
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const p = await b.newPage({ viewport: { width: w, height: h }, hasTouch: true })
await p.goto('http://localhost:5191/practice/chord-player'); await p.waitForTimeout(2500)
await p.getByRole('button', { name: /^Verse settings/ }).first().click(); await p.waitForTimeout(900)
console.log(size, await p.evaluate(() => JSON.stringify(document.querySelector('[role=dialog]')?.getBoundingClientRect().toJSON(), ['x', 'y', 'width', 'height'])))
await b.close()
