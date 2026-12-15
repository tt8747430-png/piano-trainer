import {
  ownProgressionId,
  ownProgressionName,
  type OwnProgression,
  type OwnProgressionId,
  type PracticeLibraryStore,
} from '@/entities/practice-library'
import { parseNumerals } from '@/shared/lib/music'

export type OwnProgressionDraft = Omit<OwnProgression, 'id'>

export function saveProgression(
  store: PracticeLibraryStore,
  draft: OwnProgressionDraft,
  id?: OwnProgressionId,
): OwnProgressionId | null {
  const name = ownProgressionName(draft.name)
  if (!name || (parseNumerals(draft.line)?.length ?? 0) === 0) return null
  const { progressions, nextOwn } = store.getState()
  if (id && progressions.some((each) => each.id === id)) {
    store.setState({
      progressions: progressions.map((each) => (each.id === id ? { ...draft, id, name } : each)),
    })
    return id
  }
  const made = ownProgressionId(nextOwn)
  store.setState({
    progressions: [...progressions, { ...draft, id: made, name }],
    nextOwn: nextOwn + 1,
  })
  return made
}
