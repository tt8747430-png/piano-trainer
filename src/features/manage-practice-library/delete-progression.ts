import type {
  OwnProgression,
  OwnProgressionId,
  PracticeLibraryStore,
} from '@/entities/practice-library'

export interface DeletedProgression {
  readonly progression: OwnProgression
  readonly at: number
  readonly favourite: boolean
}

export function deleteProgression(
  store: PracticeLibraryStore,
  id: OwnProgressionId,
): DeletedProgression | null {
  const { progressions, favourites } = store.getState()
  const at = progressions.findIndex((each) => each.id === id)
  const progression = progressions[at]
  if (!progression) return null
  store.setState((state) => ({
    progressions: state.progressions.filter((each) => each.id !== id),
    favourites: {
      ...state.favourites,
      progressions: state.favourites.progressions.filter((each) => each !== id),
    },
  }))
  return { progression, at, favourite: favourites.progressions.includes(id) }
}

export function restoreProgression(store: PracticeLibraryStore, deleted: DeletedProgression): void {
  const { progression, at, favourite } = deleted
  store.setState((state) =>
    state.progressions.some((each) => each.id === progression.id)
      ? state
      : {
          progressions: state.progressions.toSpliced(at, 0, progression),
          favourites: favourite
            ? {
                ...state.favourites,
                progressions: [...state.favourites.progressions, progression.id],
              }
            : state.favourites,
        },
  )
}
