const followsSheetAbove = (popup: HTMLElement): boolean =>
  popup.hasAttribute('data-nested-drawer-open') ||
  popup
    .getAnimations()
    .some((each) => each instanceof CSSTransition && each.transitionProperty === 'height')

const shrinksInPlace = (popup: HTMLElement): boolean => popup.dataset.side === 'bottom'

const isTyping = ({ target }: Event): boolean =>
  target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement

export const holdTallestUnder =
  (cap: string) =>
  (popup: HTMLElement | null): (() => void) | undefined => {
    if (popup === null) return
    let tallest = 0
    const hold = () => {
      if (popup.offsetHeight <= tallest || followsSheetAbove(popup)) return
      tallest = popup.offsetHeight
      popup.style.setProperty('--held-height', `min(${tallest}px, ${cap})`)
    }
    const letGo = (press: Event) => {
      if (!shrinksInPlace(popup) || isTyping(press)) return
      requestAnimationFrame(() => {
        tallest = 0
        popup.style.removeProperty('--held-height')
        hold()
      })
    }
    const observer = new ResizeObserver(hold)
    observer.observe(popup)
    popup.addEventListener('click', letGo)
    return () => {
      observer.disconnect()
      popup.removeEventListener('click', letGo)
    }
  }
