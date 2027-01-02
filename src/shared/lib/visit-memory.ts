export interface VisitMemory<T> {
  read(source: object, key: string): T | undefined
  keep(source: object, key: string, value: T): void
  forget(source: object): void
}

const forgetters = new Set<() => void>()

export function createVisitMemory<T>(): VisitMemory<T> {
  let values = new WeakMap<object, Map<string, T>>()
  forgetters.add(() => {
    values = new WeakMap()
  })
  return {
    read: (source, key) => values.get(source)?.get(key),
    keep: (source, key, value) => {
      values.set(source, (values.get(source) ?? new Map<string, T>()).set(key, value))
    },
    forget: (source) => void values.delete(source),
  }
}

export function forgetVisits(): void {
  for (const forget of forgetters) forget()
}
