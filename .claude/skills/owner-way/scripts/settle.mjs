const BUSY =
  '[aria-busy="true"], [role="progressbar"]:not([aria-valuenow]), [data-slot="score-skeleton"], [class*="skeleton" i], [class*="animate-pulse"], [class*="animate-spin"], [class*="spinner" i], [class*="loading" i]:not(html):not(body)'

export async function settle(page, { timeout = 30000 } = {}) {
  const late = []
  const step = (name, wait) => wait.catch(() => late.push(name))
  await step('load', page.waitForLoadState('load', { timeout }))
  await Promise.all([
    step('network', page.waitForLoadState('networkidle', { timeout })),
    step('fonts', page.evaluate(() => document.fonts.ready.then(() => true))),
    step(
      'images',
      page.waitForFunction(
        () => [...document.images].every((image) => image.complete && (image.naturalWidth > 0 || !image.src)),
        null,
        { timeout },
      ),
    ),
  ])
  await step(
    'content',
    page.waitForFunction(() => document.body && document.body.innerText.trim().length > 0, null, { timeout }),
  )
  await step(
    'busy',
    page.waitForFunction(
      (selector) =>
        [...document.querySelectorAll(selector)].every((element) => {
          const box = element.getBoundingClientRect()
          let clip = { top: 0, bottom: innerHeight, left: 0, right: innerWidth }
          for (let up = element.parentElement; up; up = up.parentElement) {
            const style = getComputedStyle(up)
            if (/(auto|scroll|hidden)/.test(style.overflowY + style.overflowX)) {
              const edge = up.getBoundingClientRect()
              clip = { top: Math.max(clip.top, edge.top), bottom: Math.min(clip.bottom, edge.bottom), left: Math.max(clip.left, edge.left), right: Math.min(clip.right, edge.right) }
            }
          }
          const away = box.bottom <= clip.top || box.top >= clip.bottom || box.right <= clip.left || box.left >= clip.right
          if (away || box.width === 0 || box.height === 0 || getComputedStyle(element).visibility === 'hidden') return true
          const x = (Math.max(box.left, clip.left) + Math.min(box.right, clip.right)) / 2
          const y = (Math.max(box.top, clip.top) + Math.min(box.bottom, clip.bottom)) / 2
          const top = document.elementFromPoint(x, y)
          return top !== null && !element.contains(top) && !top.contains(element)
        }),
      BUSY,
      { timeout },
    ),
  )
  await step(
    'layout',
    page.waitForFunction(
      () => {
        const now = `${document.documentElement.scrollWidth}x${document.documentElement.scrollHeight}x${document.getElementsByTagName('*').length}`
        const still = window.__settleLast === now
        window.__settleLast = now
        return still
      },
      null,
      { timeout, polling: 250 },
    ),
  )
  return late
}

const WAYS_OUT = [
  /^skip( the)? tour$/i,
  /^skip$/i,
  /^not now$/i,
  /^maybe later$/i,
  /^no,? thanks$/i,
  /^start playing$/i,
  /^начать$/i,
  /^got it$/i,
  /^ok,? got it$/i,
  /^reject( all)?$/i,
  /^only (necessary|essential)( cookies)?$/i,
  /^accept( all)?( cookies)?$/i,
  /^close$/i,
  /^закрыть$/i,
  /^dismiss$/i,
]
const INTERRUPTIONS =
  '[role="dialog"], [role="alertdialog"], [aria-modal="true"], [class*="tour" i], [class*="cookie" i], [class*="consent" i], [class*="banner" i], [class*="onboard" i], [id*="cookie" i], [id*="consent" i]'

export async function clearOnboarding(page, { rounds = 6 } = {}) {
  if (process.env.ONBOARDING === '1') return []
  const dismissed = []
  for (let round = 0; round < rounds; round += 1) {
    const way = await page.evaluate(
      ([selector, patterns]) => {
        const regexes = patterns.map(([source, flags]) => new RegExp(source, flags))
        const visible = (element) => {
          const box = element.getBoundingClientRect()
          return box.width > 0 && box.height > 0 && getComputedStyle(element).visibility !== 'hidden'
        }
        const own = (element) =>
          /^(settings|настройки)$/i.test((element.getAttribute('aria-label') || element.querySelector('h1, h2')?.textContent || '').trim())
        const layers = [...document.querySelectorAll(selector)].filter((layer) => visible(layer) && !own(layer) && !layer.closest('[data-closed], [data-ending-style]'))
        for (const regex of regexes)
          for (const layer of layers)
            for (const control of layer.querySelectorAll('button, [role="button"], a')) {
              const name = (control.getAttribute('aria-label') || control.textContent || '').trim()
              if (visible(control) && regex.test(name)) {
                control.setAttribute('data-way-out', 'true')
                return name
              }
            }
        return null
      },
      [INTERRUPTIONS, WAYS_OUT.map((regex) => [regex.source, regex.flags])],
    )
    if (!way) break
    await page.locator('[data-way-out="true"]').first().dispatchEvent('click', undefined, { timeout: 3000 }).catch(() => {})
    await page.evaluate(() => document.querySelector('[data-way-out]')?.removeAttribute('data-way-out'))
    await page.waitForLoadState('networkidle', { timeout: 8000 }).catch(() => {})
    dismissed.push(way)
  }
  const open = await page.evaluate(
    (selector) =>
      [...document.querySelectorAll(selector)].some((element) => {
        if (/^(settings|настройки)$/i.test((element.getAttribute('aria-label') || element.querySelector('h1, h2')?.textContent || '').trim())) return false
        const box = element.getBoundingClientRect()
        return box.width > 0 && box.height > 0 && getComputedStyle(element).visibility !== 'hidden'
      }),
    INTERRUPTIONS,
  )
  if (open) await page.keyboard.press('Escape').catch(() => {})
  return dismissed
}
