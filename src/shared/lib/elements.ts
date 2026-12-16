type ElementKind<E extends Element> = abstract new () => E

export function elementIn<E extends Element>(
  root: ParentNode | null | undefined,
  selector: string,
  kind: ElementKind<E>,
): E | null {
  const found = root?.querySelector(selector)
  return found instanceof kind ? found : null
}

export const elementsIn = <E extends Element>(
  root: ParentNode | null | undefined,
  selector: string,
  kind: ElementKind<E>,
): E[] =>
  [...(root?.querySelectorAll(selector) ?? [])].filter((each): each is E => each instanceof kind)

export function closestOf<E extends Element>(
  from: Element | null | undefined,
  selector: string,
  kind: ElementKind<E>,
): E | null {
  const found = from?.closest(selector)
  return found instanceof kind ? found : null
}
