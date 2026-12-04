export function barUnder(x: number, y: number): number | null {
  for (const element of document.elementsFromPoint(x, y)) {
    const bar = element.closest('[data-bar]')
    if (bar) return Number(bar.getAttribute('data-bar'))
  }
  return null
}
