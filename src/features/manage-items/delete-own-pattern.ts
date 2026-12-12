import type { OwnPattern, OwnPatternId, PatternsStore } from '@/entities/pattern'

export interface DeletedPattern {
  readonly pattern: OwnPattern
  readonly at: number
  readonly favourite: boolean
}

export function deleteOwnPattern(store: PatternsStore, id: OwnPatternId): DeletedPattern | null {
  const { own, favourites } = store.getState()
  const at = own.findIndex((pattern) => pattern.id === id)
  const pattern = own[at]
  if (!pattern) return null
  store.setState((state) => ({
    own: state.own.filter((each) => each.id !== id),
    favourites: state.favourites.filter((ref) => ref !== id),
  }))
  return { pattern, at, favourite: favourites.includes(id) }
}

export function restoreOwnPattern(store: PatternsStore, deleted: DeletedPattern): void {
  const { pattern, at, favourite } = deleted
  store.setState((state) =>
    state.own.some((each) => each.id === pattern.id)
      ? state
      : {
          own: state.own.toSpliced(at, 0, pattern),
          favourites: favourite ? [...state.favourites, pattern.id] : state.favourites,
        },
  )
}
