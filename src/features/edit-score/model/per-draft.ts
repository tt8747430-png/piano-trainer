import type { Draft } from '@/entities/piece'

export function perDraft<Result>(read: (draft: Draft) => Result): (draft: Draft) => Result {
  const kept = new WeakMap<Draft, { readonly result: Result }>()
  return (draft) => {
    const known = kept.get(draft)
    if (known) return known.result
    const result = read(draft)
    kept.set(draft, { result })
    return result
  }
}
