import { chromium } from 'playwright'
const [size] = process.argv.slice(2); const [W, H] = size.split('x').map(Number)
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const p = await b.newPage({ viewport: { width: W, height: H } })
await p.goto('http://localhost:5191/practice/chord-player'); await p.waitForTimeout(2500)
const snap = await p.locator('body').ariaSnapshot()
console.log(snap.split('\n').filter(l => /- (button|switch|tab|link|slider|combobox)( |:|$)/.test(l.trim()) && !/"[^"]+"/.test(l)).slice(0, 20).join('\n') || 'all named')
await b.close()
