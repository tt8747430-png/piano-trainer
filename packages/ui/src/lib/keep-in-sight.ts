export const overflows = (box: Element): boolean => box.scrollHeight > box.clientHeight

export function scrollerOf(
  element: Element,
  counts: (box: Element) => boolean = () => true,
): Element | null {
  for (let box = element.parentElement; box; box = box.parentElement)
    if (/auto|scroll/.test(getComputedStyle(box).overflowY) && counts(box)) return box
  return null
}

export function keepInSight(place: Element, bring: () => void): () => void {
  let arrived = false
  let left = false
  const sight = new IntersectionObserver(([entry]) => {
    if (entry?.isIntersecting) arrived = true
    left = arrived && !entry?.isIntersecting
  })
  const size = new ResizeObserver(() => {
    if (!left) bring()
  })
  sight.observe(place)
  size.observe(place)
  const scroller = scrollerOf(place)
  if (scroller) size.observe(scroller)
  return () => {
    sight.disconnect()
    size.disconnect()
  }
}
