import { readFileSync } from 'node:fs'
import { chromium } from 'playwright'
import { runtime } from './runtime.mjs'
const P = new URL('../practice/project/', import.meta.url).pathname
const RT = runtime()
const [file, vw, vh, steps, out] = process.argv.slice(2)
const browser = await chromium.launch({
  executablePath: '/opt/pw-browsers/chromium',
  args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
})
const page = await browser.newPage({
  viewport: { width: +vw, height: +vh },
  deviceScaleFactor: +(process.env.DSF || 1),
})
page.on('pageerror', (e) => console.log('PAGEERROR', e.message))
page.on(
  'console',
  (m) =>
    (m.type() === 'error' || m.type() === 'warning') &&
    !/Expected (number|length|moveto|\'\)\')|404/.test(m.text()) &&
    console.log('CONSOLE', m.type(), m.text().slice(0, 300)),
)
await page.route('http://canvas.local/**', (route) => {
  const u = new URL(route.request().url())
  if (u.pathname.endsWith('support.js'))
    return route.fulfill({ contentType: 'text/javascript', body: RT })
  if (u.pathname.endsWith('.dc.html'))
    return route.fulfill({
      contentType: 'text/html; charset=utf-8',
      headers: process.env.CSP
        ? {
            'Content-Security-Policy':
              "default-src 'none'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'unsafe-inline' https:; img-src data: blob: 'self'; font-src https: data:; connect-src 'none'",
          }
        : {},
      body: readFileSync(P + u.pathname.split('/').pop(), 'utf8'),
    })
  return route.fulfill({ status: 404, body: '' })
})
await page.route(/^https:\/\/(?!canvas\.local)/, (r) => r.continue())
await page.goto('http://canvas.local/project/' + file + '.dc.html')
await page.waitForTimeout(2500)
let i = 0
for (const s of JSON.parse(steps)) {
  if (s.state) {
    await page.evaluate(() =>
      [...document.querySelectorAll('*')]
        .find((x) => x.childElementCount === 0 && x.textContent.trim() === 'States')
        ?.click(),
    )
    await page.waitForTimeout(300)
    const ok = await page.evaluate((name) => {
      const b = [...document.querySelectorAll('button')].find((x) => x.textContent.trim() === name)
      b?.click()
      return !!b
    }, s.state)
    if (!ok) console.log('ERR no state', s.state)
    await page.waitForTimeout(800)
  }
  if (s.click) {
    const l = page.locator(s.click).first()
    console.log('click', s.click, await l.count())
    await l.click({ timeout: 3000 }).catch((e) => console.log('ERR', e.message.slice(0, 200)))
  }
  if (s.hover) {
    await page
      .locator(s.hover)
      .first()
      .hover({ timeout: 3000 })
      .catch((e) => console.log('ERR', e.message.slice(0, 200)))
  }
  if (s.fill)
    await page
      .locator(s.fill[0])
      .first()
      .fill(s.fill[1])
      .catch((e) => console.log('ERR', e.message.slice(0, 200)))
  if (s.drag) {
    const b = await page.locator(s.drag[0]).first().boundingBox()
    if (!b) console.log('ERR no box', s.drag[0])
    else {
      await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2)
      await page.mouse.down()
      await page.mouse.move(s.drag[1], s.drag[2], { steps: 8 })
      await page.mouse.up()
    }
  }
  if (s.wait) await page.waitForTimeout(s.wait)
  if (s.shot)
    await page.screenshot({
      path: out + '-' + i++ + (process.env.JPG ? '.jpg' : '.png'),
      ...(process.env.JPG ? { type: 'jpeg', quality: 70 } : {}),
      ...(s.shot.clip ? { clip: s.shot.clip } : {}),
    })
  if (s.eval) console.log(await page.evaluate(s.eval))
}
await browser.close()
