import {
  duplicated,
  filed,
  placesOf,
  putBack,
  renamed,
  tagged,
  withNew,
  withShape,
  without,
  type NewVoicing,
  newVoicingId,
  type VoicingLibrary,
  type VoicingsStore,
} from '@/entities/voicing-library'

const change = (store: VoicingsStore, next: (library: VoicingLibrary) => VoicingLibrary) =>
  store.setState((state) => next(state))

export function saveNewVoicing(store: VoicingsStore, made: NewVoicing): string {
  const id = newVoicingId()
  change(store, (library) => withNew(library, made, id))
  return id
}

export const saveVoicingShape = (store: VoicingsStore, id: string, made: NewVoicing) =>
  change(store, (library) => withShape(library, id, made))

export const renameVoicing = (store: VoicingsStore, id: string, name: string) =>
  change(store, (library) => renamed(library, id, name))

export const duplicateVoicing = (store: VoicingsStore, id: string, name: string) =>
  change(store, (library) => duplicated(library, id, name))

export const unfileVoicings = (store: VoicingsStore, ids: readonly string[]) =>
  change(store, (library) => filed(library, ids, null))

export const tagVoicings = (store: VoicingsStore, ids: readonly string[], tag: string) =>
  change(store, (library) => tagged(library, ids, tag))

export function placesKept(store: VoicingsStore, ids: readonly string[]): () => void {
  const kept = placesOf(store.getState(), ids)
  return () => change(store, (library) => putBack(without(library, ids), kept))
}

export function deleteVoicings(store: VoicingsStore, ids: readonly string[]): () => void {
  const undo = placesKept(store, ids)
  change(store, (library) => without(library, ids))
  return undo
}
