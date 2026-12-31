;() => {
  const found = []
  const seen = (element) => {
    const box = element.getBoundingClientRect()
    const style = getComputedStyle(element)
    return box.width > 3 && box.height > 3 && style.visibility !== 'hidden' && style.opacity !== '0'
  }
  const name = (element) =>
    (element.getAttribute('aria-label') || element.textContent || '').trim().slice(0, 28)
  const buttons = [...document.querySelectorAll('[class*="group/button"]')].filter(
    (element) => seen(element) && !element.closest('[data-player-bar]'),
  )
  const height = (element) => Math.round(element.getBoundingClientRect().height)
  const middle = (element) => {
    const box = element.getBoundingClientRect()
    return (box.top + box.bottom) / 2
  }
  buttons.forEach((element, index) => {
    const before = buttons[index - 1]
    if (
      before?.parentElement === element.parentElement &&
      Math.abs(middle(before) - middle(element)) < 6 &&
      Math.abs(height(before) - height(element)) > 1
    )
      found.push(
        `PAIR ${height(before)} and ${height(element)}: "${name(before)}", "${name(element)}"`,
      )
    const { borderStartStartRadius: start, borderEndEndRadius: end } = getComputedStyle(element)
    if (![start, end].some((corner) => ['4px', '8px', '12px'].includes(corner)))
      found.push(`CORNER ${start}: "${name(element)}"`)
  })
  const probe = document.body.appendChild(document.createElement('i'))
  probe.style.color = 'var(--primary)'
  const primary = getComputedStyle(probe).color
  probe.remove()
  const blue = buttons.filter(
    (element) =>
      getComputedStyle(element).backgroundColor === primary &&
      !element.matches('.chosen-look, [aria-pressed=true]') &&
      element.getBoundingClientRect().top < innerHeight,
  )
  if (blue.length > 2) found.push(`BLUE ${blue.length}: ${blue.map(name).join(', ')}`)
  const cards = [...document.querySelectorAll('.card')].filter(seen)
  for (const card of cards) {
    const outer = card.parentElement?.closest('.card')
    if (outer) found.push(`CARD IN CARD: "${name(card)}" in "${name(outer)}"`)
  }
  const CONTROL = 'button, a[href], input, select, textarea, [role=slider], [role=switch]'
  const shown = (element) => {
    const box = element.getBoundingClientRect()
    const cut = {
      left: Math.max(0, box.left),
      top: Math.max(0, box.top),
      right: Math.min(innerWidth, box.right),
      bottom: Math.min(innerHeight, box.bottom),
    }
    for (let outer = element.parentElement; outer; outer = outer.parentElement) {
      if (getComputedStyle(outer).overflow === 'visible') continue
      const edge = outer.getBoundingClientRect()
      cut.left = Math.max(cut.left, edge.left)
      cut.top = Math.max(cut.top, edge.top)
      cut.right = Math.min(cut.right, edge.right)
      cut.bottom = Math.min(cut.bottom, edge.bottom)
    }
    return cut
  }
  const layer = (element) => {
    for (let outer = element; outer; outer = outer.parentElement)
      if (['fixed', 'sticky'].includes(getComputedStyle(outer).position)) return outer
    return null
  }
  const NOTE = /^[A-G]( sharp| flat|[♯♭#b])? ?\d$/
  const onPurpose = (under, over) =>
    (NOTE.test(name(under)) && NOTE.test(name(over))) ||
    under.closest('svg, [data-area=sheet]') ||
    under.parentElement === over.parentElement ||
    (over.closest('[role=dialog], [role=menu]') ?? under).contains(under) === false ||
    (layer(under) === null && layer(over) !== null)
  for (const element of [...document.querySelectorAll(CONTROL)].filter(seen)) {
    const { left, top, right, bottom } = shown(element)
    if (right - left < 16 || bottom - top < 16) continue
    const x = (left + right) / 2
    const y = (top + bottom) / 2
    const points = [
      [x, y],
      [left + 6, y],
      [right - 6, y],
      [x, top + 6],
      [x, bottom - 6],
    ]
    for (const [atX, atY] of points) {
      const over = document.elementFromPoint(atX, atY)?.closest(CONTROL)
      if (over && !over.contains(element) && !element.contains(over) && !onPurpose(element, over))
        found.push(`COVERED "${name(element)}" by "${name(over)}"`)
    }
  }
  if (document.documentElement.scrollWidth > innerWidth + 1) found.push('SIDEWAYS scroll')
  return [...new Set(found)]
}
