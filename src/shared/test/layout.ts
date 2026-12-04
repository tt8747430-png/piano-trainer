import { onTestFinished, vi } from 'vitest'

export function stubBox(
  element: Element,
  {
    left = 0,
    top = 0,
    width,
    height,
  }: { left?: number; top?: number; width: number; height: number },
) {
  const box: DOMRect = {
    x: left,
    y: top,
    left,
    top,
    width,
    height,
    right: left + width,
    bottom: top + height,
    toJSON: () => ({ left, top, width, height }),
  }
  vi.spyOn(element, 'getBoundingClientRect').mockReturnValue(box)
}

export function stubScrolling({
  clientWidth,
  scrollWidth,
}: {
  clientWidth: number
  scrollWidth: number
}) {
  const positions = new WeakMap<Element, number>()
  const scrolls: number[] = []
  vi.spyOn(Element.prototype, 'clientWidth', 'get').mockReturnValue(clientWidth)
  vi.spyOn(Element.prototype, 'scrollWidth', 'get').mockReturnValue(scrollWidth)
  const scrollLeft = Object.getOwnPropertyDescriptor(Element.prototype, 'scrollLeft')
  Object.defineProperty(Element.prototype, 'scrollLeft', {
    configurable: true,
    get(this: Element) {
      return positions.get(this) ?? 0
    },
    set(this: Element, left: number) {
      positions.set(this, left)
      this.dispatchEvent(new Event('scroll'))
    },
  })
  onTestFinished(() => {
    if (scrollLeft) Object.defineProperty(Element.prototype, 'scrollLeft', scrollLeft)
  })
  Object.defineProperty(Element.prototype, 'scrollTo', {
    configurable: true,
    value(this: Element, options: ScrollToOptions) {
      const left = options.left ?? 0
      scrolls.push(left)
      positions.set(this, left)
      this.dispatchEvent(new Event('scroll'))
    },
  })
  onTestFinished(() => void Reflect.deleteProperty(Element.prototype, 'scrollTo'))
  return { scrolls }
}

export function stubTextLayout() {
  const proto = Range.prototype
  const own = {
    getClientRects: Object.getOwnPropertyDescriptor(proto, 'getClientRects'),
    getBoundingClientRect: Object.getOwnPropertyDescriptor(proto, 'getBoundingClientRect'),
  }
  const empty = (): DOMRect => ({
    x: 0,
    y: 0,
    left: 0,
    top: 0,
    width: 0,
    height: 0,
    right: 0,
    bottom: 0,
    toJSON: () => ({}),
  })
  const none = (): DOMRectList =>
    Object.assign<DOMRect[], Pick<DOMRectList, 'item'>>([], { item: () => null })
  Object.defineProperty(proto, 'getClientRects', {
    configurable: true,
    writable: true,
    value: none,
  })
  Object.defineProperty(proto, 'getBoundingClientRect', {
    configurable: true,
    writable: true,
    value: empty,
  })
  onTestFinished(() => {
    for (const [name, was] of Object.entries(own)) {
      if (was) Object.defineProperty(proto, name, was)
      else Reflect.deleteProperty(proto, name)
    }
  })
}
