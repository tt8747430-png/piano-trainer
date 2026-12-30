;() => {
  const el = document.activeElement
  if (!el || el === document.body || !el.matches(':focus-visible')) return null
  const style = getComputedStyle(el)
  const width = parseFloat(style.outlineWidth) || 0
  if (style.outlineStyle === 'none' || width === 0) return null
  const reach = Math.max(0, parseFloat(style.outlineOffset) + width)
  const box = el.getBoundingClientRect()
  if (box.width <= 1 || box.height <= 1 || el.hasAttribute('data-base-ui-focus-guard')) return null
  const ring = {
    left: box.left - reach,
    right: box.right + reach,
    top: box.top - reach,
    bottom: box.bottom + reach,
  }
  const name = (
    el.getAttribute('aria-label') ||
    el.textContent ||
    el.getAttribute('placeholder') ||
    el.tagName
  )
    .trim()
    .replace(/\s+/g, ' ')
    .slice(0, 40)
  const where = (node) =>
    node.getAttribute('data-slot') ||
    node.getAttribute('aria-label') ||
    node.className.toString().split(' ').slice(0, 3).join('.') ||
    node.tagName
  const cuts = []
  const edges = (clip, sides) => {
    const by = {
      left: clip.left - ring.left,
      right: ring.right - clip.right,
      top: clip.top - ring.top,
      bottom: ring.bottom - clip.bottom,
    }
    return sides.filter((side) => by[side] > 0.5).map((side) => `${side} ${Math.round(by[side])}px`)
  }
  const holdsFixed = (s) =>
    s.transform !== 'none' ||
    s.filter !== 'none' ||
    s.perspective !== 'none' ||
    /paint|layout|strict|content/.test(s.contain)
  let escaped = getComputedStyle(el).position === 'fixed'
  for (let up = el.parentElement; up && up !== document.documentElement; up = up.parentElement) {
    const s = getComputedStyle(up)
    if (escaped && !holdsFixed(s)) continue
    escaped = escaped ? s.position === 'fixed' || !holdsFixed(s) : s.position === 'fixed'
    const clipsX = s.overflowX !== 'visible' || /paint|strict|content/.test(s.contain)
    const clipsY = s.overflowY !== 'visible' || /paint|strict|content/.test(s.contain)
    if (!clipsX && !clipsY) continue
    const r = up.getBoundingClientRect()
    const inner = {
      left: r.left + up.clientLeft,
      top: r.top + up.clientTop,
      right: r.left + up.clientLeft + up.clientWidth,
      bottom: r.top + up.clientTop + up.clientHeight,
    }
    const sides = [...(clipsX ? ['left', 'right'] : []), ...(clipsY ? ['top', 'bottom'] : [])]
    const cut = edges(inner, sides)
    if (cut.length) cuts.push(`${cut.join(', ')} by ${where(up)}`)
  }
  const screen = edges({ left: 0, top: 0, right: innerWidth, bottom: innerHeight }, [
    'left',
    'right',
    'top',
    'bottom',
  ])
  if (screen.length) cuts.push(`${screen.join(', ')} by the window`)
  const found = [
    ...(cuts.length ? [`CUT ring of “${name}”: ${cuts.join('; ')}`] : []),
    ...(style.borderRadius === '0px' ? [`SQUARE ring of “${name}” (${where(el)})`] : []),
  ]
  return found.length ? found.join('\n') : null
}
