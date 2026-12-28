const followsSheetAbove = (popup: HTMLElement): boolean =>
  popup.hasAttribute('data-nested-drawer-open') ||
  popup
    .getAnimations()
    .some((each) => each instanceof CSSTransition && each.transitionProperty === 'height')

export const holdTallestUnder =
  (cap: string) =>
  (popup: HTMLElement | null): (() => void) | undefined => {
    if (popup === null) return
    let tallest = 0
    const observer = new ResizeObserver(() => {
      if (popup.offsetHeight <= tallest || followsSheetAbove(popup)) return
      tallest = popup.offsetHeight
      popup.style.setProperty('--held-height', `min(${tallest}px, ${cap})`)
    })
    observer.observe(popup)
    return () => observer.disconnect()
  }
