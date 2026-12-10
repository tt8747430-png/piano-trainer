type NoteDrop = (x: number, y: number, element: HTMLElement) => boolean

const drops = new WeakMap<Element, NoteDrop>()

export function noteDropTarget(drop: NoteDrop) {
  return (element: Element | null) => {
    if (element) drops.set(element, drop)
  }
}

export function chooseNoteAt(x: number, y: number): boolean {
  for (const element of document.elementsFromPoint(x, y)) {
    const drop = drops.get(element)
    if (drop && element instanceof HTMLElement) return drop(x, y, element)
  }
  return false
}
