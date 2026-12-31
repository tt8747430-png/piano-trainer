;(at = 'top', opened = false) => {
  const found = []
  const styles = new Map()
  const rects = new Map()
  const styleOf = (el) => {
    let style = styles.get(el)
    if (!style) styles.set(el, (style = getComputedStyle(el)))
    return style
  }
  const rectOf = (el) => {
    let rect = rects.get(el)
    if (!rect) rects.set(el, (rect = el.getBoundingClientRect()))
    return rect
  }
  const floats = (el) => {
    const cs = styleOf(el)
    return (
      cs.position === 'fixed' ||
      cs.position === 'sticky' ||
      (cs.position === 'absolute' && Number(cs.zIndex) >= 10)
    )
  }
  const layered = (el) => {
    for (let e = el; e && e !== document.body; e = e.parentElement) if (floats(e)) return e
    return null
  }
  const clips = new Map()
  const shown = (el) => {
    let box = clips.get(el)
    if (box) return box
    let { left, top, right, bottom } = rectOf(el)
    for (let e = el.parentElement; e && e !== document.body; e = e.parentElement) {
      const cs = styleOf(e)
      if (cs.overflowX === 'visible' && cs.overflowY === 'visible') continue
      const r = rectOf(e)
      left = Math.max(left, r.left)
      top = Math.max(top, r.top)
      right = Math.min(right, r.right)
      bottom = Math.min(bottom, r.bottom)
    }
    clips.set(el, (box = { left, top, right, bottom }))
    return box
  }
  const name = (el) => {
    const label = el.getAttribute('aria-label') || el.textContent?.trim().slice(0, 40) || ''
    return `${el.tagName.toLowerCase()}${el.id ? '#' + el.id : ''}${label ? ` “${label}”` : ''}`
  }
  const visible = (el) => {
    const r = rectOf(el)
    if (r.width <= 1 || r.height <= 1) return false
    if (r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth) return false
    const cs = styleOf(el)
    return cs.visibility !== 'hidden' && cs.display !== 'none' && Number(cs.opacity) > 0.05
  }
  const hidden = (el) => el.closest('[aria-hidden="true"], [inert], .sr-only')
  const isKey = (el) =>
    el.hasAttribute('data-midi') ||
    /^[A-G]( sharp| flat)?\s?-?\d$|^Bar \d+|^Такт \d+/.test(el.getAttribute('aria-label') ?? '')
  const stretched = (el) => {
    if (el.textContent?.trim() || styleOf(el).position !== 'absolute' || !el.parentElement)
      return false
    const r = rectOf(el)
    const p = rectOf(el.parentElement)
    return (
      Math.abs(r.left - p.left) < 1 &&
      Math.abs(r.top - p.top) < 1 &&
      Math.abs(r.right - p.right) < 1 &&
      Math.abs(r.bottom - p.bottom) < 1
    )
  }
  const inScore = (el) =>
    el.closest(
      '[data-slot="score"], [data-slot="sheet-line"] [data-slot$="-target"]:not([data-slot="chord-target"])',
    ) !== null
  const all = [...document.querySelectorAll('body *')]
  const texts = all.filter(
    (el) =>
      [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) &&
      visible(el) &&
      !hidden(el),
  )
  for (const el of texts) {
    const cs = styleOf(el)
    if (
      el.scrollWidth > el.clientWidth + 1 &&
      cs.textOverflow !== 'ellipsis' &&
      cs.overflowX !== 'visible'
    )
      found.push(`CUT ${name(el)}: ${el.scrollWidth - el.clientWidth}px of text hidden`)
  }
  const leaves = [
    ...texts,
    ...document.querySelectorAll('button, a, [role="button"], input, svg:not(svg svg)'),
  ].filter((el) => visible(el) && !hidden(el) && !inScore(el) && !isKey(el) && !stretched(el))
  const boxes = leaves.map((el) => [el, shown(el), layered(el)])
  const filledAt = (shape, x, y) => {
    const matrix = shape.getScreenCTM()
    if (!matrix) return false
    const point = new DOMPoint(x, y).matrixTransform(matrix.inverse())
    return shape.isPointInFill(point)
  }
  const shapes = (a, b) => {
    if (!(a instanceof SVGGeometryElement && b instanceof SVGGeometryElement)) return false
    const ra = rectOf(a)
    const rb = rectOf(b)
    const left = Math.max(ra.left, rb.left)
    const right = Math.min(ra.right, rb.right)
    const top = Math.max(ra.top, rb.top)
    const bottom = Math.min(ra.bottom, rb.bottom)
    for (let i = 1; i < 8; i++)
      for (let j = 1; j < 8; j++) {
        const x = left + ((right - left) * i) / 8
        const y = top + ((bottom - top) * j) / 8
        const inside = (shape) =>
          [
            [0, 0],
            [1.5, 0],
            [-1.5, 0],
            [0, 1.5],
            [0, -1.5],
          ].every(([dx, dy]) => filledAt(shape, x + dx, y + dy))
        if (inside(a) && inside(b)) return false
      }
    return true
  }
  const cross = (a, b, m = 2) =>
    a.left + m < b.right && b.left + m < a.right && a.top + m < b.bottom && b.top + m < a.bottom
  boxes.sort((a, b) => a[1].left - b[1].left)
  for (let i = 0; i < boxes.length; i++)
    for (let j = i + 1; j < boxes.length; j++) {
      const [a, ra, la] = boxes[i]
      const [b, rb, lb] = boxes[j]
      if (rb.left >= ra.right - 2) break
      if (la !== lb || a.contains(b) || b.contains(a) || !cross(ra, rb)) continue
      const x = (Math.max(ra.left, rb.left) + Math.min(ra.right, rb.right)) / 2
      const y = (Math.max(ra.top, rb.top) + Math.min(ra.bottom, rb.bottom)) / 2
      const top = document.elementFromPoint(x, y)
      if (!top || !(a.contains(top) || b.contains(top) || top.contains(a) || top.contains(b)))
        continue
      if (shapes(a, b)) continue
      found.push(`OVERLAP ${name(a)} × ${name(b)} at ${Math.round(x)},${Math.round(y)}`)
    }
  const OPENED =
    '[data-slot="popover-content"], [data-slot="dropdown-menu-content"], [data-slot="select-content"], [data-slot="tooltip-content"]'
  const grew = (el) => {
    const base = el.closest('[data-shot-base]')
    if (!base) return true
    const r = rectOf(base)
    return (
      base.getAttribute('data-shot-base') !==
      `${Math.round(r.width)}x${Math.round(r.height)}x${base.getElementsByTagName('*').length}`
    )
  }
  const askedFor = (el) => el.closest(OPENED) || el.querySelector(OPENED) || (opened && grew(el))
  const layers = all.filter(
    (el) => floats(el) && !askedFor(el) && !el.closest('[aria-live]') && visible(el) && !hidden(el),
  )
  for (const layer of layers) {
    const r = rectOf(layer)
    if (r.width >= innerWidth - 2 && r.height >= innerHeight - 2) continue
    const low = r.top > innerHeight / 2
    const stacked = layers.some(
      (other) =>
        other !== layer && !layer.contains(other) && Math.abs(rectOf(other).bottom - r.top) < 4,
    )
    const edged = r.top < 16 || r.bottom > innerHeight * 0.75 || stacked
    if (edged && at !== 'only' && ((low && at !== 'end') || (!low && at !== 'top'))) continue
    for (const el of texts) {
      if (layer.contains(el) || el.contains(layer)) continue
      const t = shown(el)
      if (t.right - t.left < 2 || t.bottom - t.top < 2 || !cross(r, t, 4)) continue
      const top = document.elementFromPoint((t.left + t.right) / 2, (t.top + t.bottom) / 2)
      if (top && layer.contains(top)) found.push(`COVERED ${name(el)} under ${name(layer)}`)
    }
  }
  const dialog = document.querySelector(
    '[role="dialog"]:not([data-slot="popover-content"]):not([aria-modal="false"]), [role="alertdialog"]',
  )
  const beside =
    dialog?.closest('[data-swipe-axis="x"]') ?? dialog?.querySelector('[data-swipe-axis="x"]')
  if (dialog && visible(dialog) && !beside) {
    for (const y of [2, innerHeight * 0.25, innerHeight * 0.5]) {
      const top = document.elementFromPoint(innerWidth / 2, y)
      if (
        top &&
        !dialog.contains(top) &&
        !top.contains(dialog) &&
        !top.closest(
          '[data-backdrop], [data-slot$="overlay"], [class*="backdrop"], [class*="overlay"]',
        )
      ) {
        const cs = getComputedStyle(top)
        if (!/blur/.test(cs.backdropFilter ?? '') && !top.closest('header'))
          found.push(`UNCOVERED page at y=${Math.round(y)} beside an open dialog: ${name(top)}`)
      }
    }
  }
  // Two controls that react to the pointer never stand edge to edge, unless they are joined on purpose: then the corners where they meet are square.
  const PRESSED =
    'button, a[href], [role="button"], [role="option"], [role="menuitem"], [role="tab"]'
  const HOVERS = matchMedia('(hover: hover)').matches
  const squareAt = (el, corners) =>
    corners.every((corner) => parseFloat(styleOf(el)[`border${corner}Radius`]) === 0)
  for (const el of document.querySelectorAll(PRESSED)) {
    if (!HOVERS || styleOf(el).position === 'absolute') continue
    const next = el.nextElementSibling
    if (
      !next?.matches(PRESSED) ||
      !visible(el) ||
      !visible(next) ||
      hidden(el) ||
      inScore(el) ||
      isKey(el)
    )
      continue
    const a = rectOf(el)
    const b = rectOf(next)
    const row = Math.abs(a.top - b.top) < 4
    const gap = row ? b.left - a.right : b.top - a.bottom
    if (gap < -1 || gap > 3.5) continue
    const [ours, theirs] = row
      ? [
          ['TopRight', 'BottomRight'],
          ['TopLeft', 'BottomLeft'],
        ]
      : [
          ['BottomLeft', 'BottomRight'],
          ['TopLeft', 'TopRight'],
        ]
    if (squareAt(el, ours) && squareAt(next, theirs)) continue
    found.push(
      `TOUCHING ${name(el)} and ${name(next)}: ${Math.round(gap * 10) / 10}px apart, 4 is the least`,
    )
  }
  const reach = (el) => {
    const r = rectOf(el)
    let { left, top, right, bottom } = r
    const placedIn = styleOf(el).position === 'static' ? el.offsetParent : el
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
    for (const el of document.querySelectorAll(
      'button, a[href], [role="button"], [role="tab"], [role="radio"]',
    )) {
      if (!visible(el) || hidden(el) || isKey(el) || inScore(el)) continue
      const r = reach(el)
      if (r.width < 43.5 || r.height < 43.5)
        found.push(`SMALL ${name(el)}: ${Math.round(r.width)}×${Math.round(r.height)}`)
    }
  return [...new Set(found)]
}
