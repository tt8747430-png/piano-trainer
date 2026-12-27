export function keepInSight(place: Element, scroller: Element, bring: () => void): () => void {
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
  size.observe(scroller)
  return () => {
    sight.disconnect()
    size.disconnect()
  }
}
