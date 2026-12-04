(at = 'top') => {
  const found = []
  const layered = (el) => {
    for (let e = el; e && e !== document.body; e = e.parentElement) {
      const cs = getComputedStyle(e)
      const p = cs.position
      if (p === 'fixed' || p === 'sticky' || (p === 'absolute' && Number(cs.zIndex) >= 10)) return e
    }
    return null
  }
  const shown = (el) => {
    let { left, top, right, bottom } = el.getBoundingClientRect()
    for (let e = el.parentElement; e && e !== document.body; e = e.parentElement) {
      const cs = getComputedStyle(e)
      if (cs.overflowX === 'visible' && cs.overflowY === 'visible') continue
      const r = e.getBoundingClientRect()
      left = Math.max(left, r.left)
      top = Math.max(top, r.top)
      right = Math.min(right, r.right)
      bottom = Math.min(bottom, r.bottom)
    }
    return { left, top, right, bottom }
  }
  const name = (el) => {
    const label = el.getAttribute('aria-label') || el.textContent?.trim().slice(0, 40) || ''
    return `${el.tagName.toLowerCase()}${el.id ? '#' + el.id : ''}${label ? ` “${label}”` : ''}`
  }
  const visible = (el) => {
    const r = el.getBoundingClientRect()
    if (r.width <= 1 || r.height <= 1) return false
    if (r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth) return false
    const cs = getComputedStyle(el)
    return cs.visibility !== 'hidden' && cs.display !== 'none' && Number(cs.opacity) > 0.05
  }
  const hidden = (el) => el.closest('[aria-hidden="true"], [inert], .sr-only')
  const isKey = (el) => el.hasAttribute('data-midi') || /^[A-G]( sharp| flat)?\s?-?\d$|^Bar \d+|^Такт \d+/.test(el.getAttribute('aria-label') ?? '')
  const inScore = (el) => el.closest('[data-slot="score"]') !== null
  const texts = [...document.querySelectorAll('body *')].filter(
    (el) => [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) && visible(el) && !hidden(el),
  )
  for (const el of texts) {
    const cs = getComputedStyle(el)
    if (el.scrollWidth > el.clientWidth + 1 && cs.textOverflow !== 'ellipsis' && cs.overflowX !== 'visible')
      found.push(`CUT ${name(el)}: ${el.scrollWidth - el.clientWidth}px of text hidden`)
  }
  const leaves = [
    ...texts,
    ...document.querySelectorAll('button, a, [role="button"], input, svg:not(svg svg)'),
  ].filter((el) => visible(el) && !hidden(el) && !inScore(el) && !isKey(el))
  const boxes = leaves.map((el) => [el, shown(el)])
  const cross = (a, b, m = 2) =>
    a.left + m < b.right && b.left + m < a.right && a.top + m < b.bottom && b.top + m < a.bottom
  for (let i = 0; i < boxes.length; i++)
    for (let j = i + 1; j < boxes.length; j++) {
      const [a, ra] = boxes[i]
      const [b, rb] = boxes[j]
      if (a.contains(b) || b.contains(a) || !cross(ra, rb)) continue
      if (layered(a) !== layered(b)) continue
      const x = (Math.max(ra.left, rb.left) + Math.min(ra.right, rb.right)) / 2
      const y = (Math.max(ra.top, rb.top) + Math.min(ra.bottom, rb.bottom)) / 2
      const top = document.elementFromPoint(x, y)
      if (!top || !(a.contains(top) || b.contains(top) || top.contains(a) || top.contains(b))) continue
      found.push(`OVERLAP ${name(a)} × ${name(b)} at ${Math.round(x)},${Math.round(y)}`)
    }
  const OPENED =
    '[data-slot="popover-content"], [data-slot="dropdown-menu-content"], [data-slot="select-content"], [data-slot="tooltip-content"]'
  const layers = [...document.querySelectorAll('body *')].filter((el) => {
    const cs = getComputedStyle(el)
    const p = cs.position
    const floats = p === 'fixed' || p === 'sticky' || (p === 'absolute' && Number(cs.zIndex) >= 10)
    const asked = el.closest(OPENED) || el.querySelector(OPENED)
    const passing = el.closest('[aria-live]')
    return floats && !asked && !passing && visible(el) && !hidden(el)
  })
  for (const layer of layers) {
    const r = layer.getBoundingClientRect()
    if (r.width >= innerWidth - 2 && r.height >= innerHeight - 2) continue
    const low = r.top > innerHeight / 2
    const stacked = layers.some(
      (other) => other !== layer && !layer.contains(other) && Math.abs(other.getBoundingClientRect().bottom - r.top) < 4,
    )
    const edged = r.top < 16 || r.bottom > innerHeight * 0.75 || stacked
    if (edged && at !== 'only' && ((low && at !== 'end') || (!low && at !== 'top'))) continue
    for (const el of texts) {
      if (layer.contains(el) || el.contains(layer)) continue
      const t = shown(el)
      if (t.right - t.left < 2 || t.bottom - t.top < 2 || !cross(r, t, 4)) continue
      const top = document.elementFromPoint((t.left + t.right) / 2, (t.top + t.bottom) / 2)
      if (top && layer.contains(top))
        found.push(`COVERED ${name(el)} under ${name(layer)}`)
    }
  }
  const dialog = document.querySelector('[role="dialog"]:not([data-slot="popover-content"]):not([aria-modal="false"]), [role="alertdialog"]')
  const beside = dialog?.closest('[data-swipe-axis="x"]') ?? dialog?.querySelector('[data-swipe-axis="x"]')
  if (dialog && visible(dialog) && !beside) {
    for (const y of [2, innerHeight * 0.25, innerHeight * 0.5]) {
      const top = document.elementFromPoint(innerWidth / 2, y)
      if (top && !dialog.contains(top) && !top.contains(dialog) && !top.closest('[data-backdrop], [class*="backdrop"], [class*="overlay"]')) {
        const cs = getComputedStyle(top)
        if (!/blur/.test(cs.backdropFilter ?? '') && !top.closest('header')) found.push(`UNCOVERED page at y=${Math.round(y)} beside an open dialog: ${name(top)}`)
      }
    }
  }
  const reach = (el) => {
    const r = el.getBoundingClientRect()
    let { left, top, right, bottom } = r
    const placedIn = getComputedStyle(el).position === 'static' ? el.offsetParent : el
    const c = (placedIn ?? el).getBoundingClientRect()
    for (const part of ['::before', '::after']) {
      const cs = getComputedStyle(el, part)
      if (cs.content === 'none' || cs.position !== 'absolute') continue
      const px = (value) => (value.endsWith('px') ? parseFloat(value) : 0)
      left = Math.min(left, c.left + px(cs.left))
      top = Math.min(top, c.top + px(cs.top))
      right = Math.max(right, c.right - px(cs.right))
      bottom = Math.max(bottom, c.bottom - px(cs.bottom))
    }
    return { width: right - left, height: bottom - top }
  }
  if (matchMedia('(pointer: coarse)').matches)
    for (const el of document.querySelectorAll('button, a[href], [role="button"], [role="tab"], [role="radio"]')) {
      if (!visible(el) || hidden(el) || isKey(el) || inScore(el)) continue
      const r = reach(el)
      if (r.width < 44 || r.height < 44) found.push(`SMALL ${name(el)}: ${Math.round(r.width)}×${Math.round(r.height)}`)
    }
  return [...new Set(found)]
}
