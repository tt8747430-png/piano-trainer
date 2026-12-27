const DRAWN_ONCE = 'style, defs'

export function copyDrawing(node: Element, copyChild: (child: Element) => Node | null): Node {
  const copy = node.cloneNode()
  for (const child of node.children) {
    if (child.matches(DRAWN_ONCE)) continue
    const copied = copyChild(child)
    if (copied) copy.appendChild(copied)
  }
  return copy
}
