export function spokenName(element: Element): string {
  const label = element.getAttribute('aria-label')
  if (label) return label
  return [...element.childNodes]
    .filter((node) => !(node instanceof Element && node.hasAttribute('aria-hidden')))
    .map((node) => (node instanceof Element ? spokenName(node) : (node.textContent ?? '')))
    .join('')
}
