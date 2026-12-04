import { vi } from 'vitest'

export function stubMatchMedia({
  dark,
  pointer,
  anyPointer = pointer,
}: {
  dark: boolean
  pointer?: 'fine' | 'coarse'
  anyPointer?: 'fine' | 'coarse'
}) {
  const state = { dark }
  const listeners = new Set<() => void>()
  const matchMedia = (media: string) => ({
    media,
    get matches() {
      if (anyPointer && media.includes('any-pointer')) return anyPointer === 'fine'
      return pointer && media.includes('pointer') ? pointer === 'fine' : state.dark
    },
    onchange: null,
    addEventListener: (_type: 'change', listener: () => void) => void listeners.add(listener),
    removeEventListener: (_type: 'change', listener: () => void) => void listeners.delete(listener),
    addListener: (listener: () => void) => void listeners.add(listener),
    removeListener: (listener: () => void) => void listeners.delete(listener),
    dispatchEvent: () => false,
  })
  vi.stubGlobal('matchMedia', matchMedia)
  return {
    setDark(next: boolean) {
      state.dark = next
      for (const listener of listeners) listener()
    },
    listenerCount: () => listeners.size,
  }
}
