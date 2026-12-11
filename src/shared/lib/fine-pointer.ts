export const hasFinePointer = (): boolean =>
  typeof matchMedia === 'function' &&
  matchMedia('(any-hover: hover) and (any-pointer: fine)').matches
