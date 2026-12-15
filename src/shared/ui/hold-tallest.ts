export const holdTallestUnder =
  (cap: string) =>
  (popup: HTMLElement | null): (() => void) | undefined => {
    if (popup === null) return
    let tallest = 0
    const observer = new ResizeObserver(() => {
      if (popup.offsetHeight <= tallest) return
      tallest = popup.offsetHeight
      popup.style.minHeight = `min(${tallest}px, ${cap})`
    })
    observer.observe(popup)
    return () => observer.disconnect()
  }
