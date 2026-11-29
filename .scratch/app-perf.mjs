import { chromium } from 'playwright'
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const p = await b.newPage({ viewport: { width: 402, height: 874 }, hasTouch: true })
const c = await p.context().newCDPSession(p); await c.send('Emulation.setCPUThrottlingRate', { rate: 4 })
await p.goto('http://localhost:5191/practice/chord-player'); await p.waitForTimeout(3000)
await p.locator('[aria-label*="open another chord sheet"]').first().click(); await p.waitForTimeout(800)
await p.locator('text=All chord sheets').click(); await p.waitForTimeout(1200)
await p.getByRole('button', { name: /^Worship songs/ }).first().click().catch(() => p.getByText('Worship songs').first().click()); await p.waitForTimeout(800); await p.getByText('Voi c').first().scrollIntoViewIfNeeded(); await p.getByText('Voi c').first().click(); await p.waitForTimeout(3000)
console.log('tiles', await p.locator('ol [aria-roledescription]').count())
const t = p.locator('ol [aria-roledescription]').nth(20); await t.scrollIntoViewIfNeeded()
for (const what of ['pick', 'open']) {
  const ms = await p.evaluate(async (what) => { const el = document.querySelectorAll('ol [aria-roledescription]')[20]; const t0 = performance.now(); el.click(); await new Promise(r => { const f = () => (what === 'open' ? document.querySelector('[role=dialog]') : el.matches('[aria-pressed=true],[aria-selected=true],[data-picked]') || true) ? r() : requestAnimationFrame(f); requestAnimationFrame(f) }); await new Promise(r => requestAnimationFrame(() => r())); return Math.round(performance.now() - t0) }, what)
  console.log(what, ms, 'ms (4x slower CPU)'); await p.waitForTimeout(600)
}
await b.close()
