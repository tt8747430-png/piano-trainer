const DRAWN_ONCE = 'style, defs'

export function withoutIds<Drawing extends Element>(copy: Drawing): Drawing {
  const inside = copy.matches('svg') ? '[id]' : 'svg [id]'
  for (const each of copy.querySelectorAll(inside)) each.removeAttribute('id')
  return copy
}

export function copyDrawing(node: Element, copyChild: (child: Element) => Node | null): Node {
  const copy = node.cloneNode()
  for (const child of node.children) {
    if (child.matches(DRAWN_ONCE)) continue
    const copied = copyChild(child)
    if (copied) copy.appendChild(copied)
  }
  return copy
}
