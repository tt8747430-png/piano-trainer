export function shownText(element: Element): string {
  return [...element.childNodes]
    .map((node) =>
      node instanceof Element
        ? node.hasAttribute('data-glyph')
          ? (node.getAttribute('data-glyph') ?? '')
          : shownText(node)
        : (node.textContent ?? ''),
    )
    .join('')
}
