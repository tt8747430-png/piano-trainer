import { onTestFinished } from 'vitest'

export function untilTestEnds(): AbortSignal {
  const testOver = new AbortController()
  onTestFinished(() => testOver.abort())
  return testOver.signal
}

export function heardUntil<T>(signal: AbortSignal, make: () => T): T {
  const heard: (() => void)[] = []
  const restore = [window, document].map((target: EventTarget) => {
    const own = Object.hasOwn(target, 'addEventListener')
    const add = target.addEventListener
    target.addEventListener = (type, listener, options) => {
      heard.push(() => target.removeEventListener(type, listener, options))
      add.call(target, type, listener, options)
    }
    return () => {
      if (own) target.addEventListener = add
      else Reflect.deleteProperty(target, 'addEventListener')
    }
  })
  try {
    return make()
  } finally {
    for (const undo of restore) undo()
    signal.addEventListener('abort', () => {
      for (const remove of heard) remove()
    })
  }
}
