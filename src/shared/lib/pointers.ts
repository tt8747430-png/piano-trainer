const matches = (query: string): boolean =>
  typeof matchMedia === 'function' && matchMedia(query).matches

export const hasFinePointer = (): boolean => matches('(any-hover: hover) and (any-pointer: fine)')

export const mainlyTouch = (): boolean => matches('(pointer: coarse)')

export const hasTouch = (): boolean => matches('(any-pointer: coarse)')
