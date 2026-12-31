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
  if (document.documentElement.scrollWidth > innerWidth + 1) found.push('SIDEWAYS scroll')
  return [...new Set(found)]
}
