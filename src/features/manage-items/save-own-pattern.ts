import {
  keptName,
  ownPatternId,
  type OwnPattern,
  type OwnPatternId,
  type PatternsStore,
} from '@/entities/pattern'

export type OwnPatternDraft = Omit<OwnPattern, 'id'>

export function saveOwnPattern(
  store: PatternsStore,
  draft: OwnPatternDraft,
  id?: OwnPatternId,
): OwnPatternId | null {
  const name = keptName(draft.name)
  if (!name) return null
  const { own, nextOwn } = store.getState()
  if (id && own.some((pattern) => pattern.id === id)) {
    store.setState({
      own: own.map((pattern) => (pattern.id === id ? { ...draft, id, name } : pattern)),
    })
    return id
  }
  const made = ownPatternId(nextOwn)
  store.setState({ own: [...own, { ...draft, id: made, name }], nextOwn: nextOwn + 1 })
  return made
}
