import {
  duplicated,
  moved,
  placesOf,
  putBack,
  renamed,
  tagged,
  withNew,
  withShape,
  without,
  type NewVoicing,
  type VoicingLibrary,
  type VoicingsStore,
} from '@/entities/voicing-library'

const change = (store: VoicingsStore, next: (library: VoicingLibrary) => VoicingLibrary) =>
  store.setState((state) => next(state))

export function saveNewVoicing(store: VoicingsStore, made: NewVoicing): string {
  const id = `voicing-${store.getState().next}`
  change(store, (library) => withNew(library, made))
  return id
}

export const saveVoicingShape = (store: VoicingsStore, id: string, made: NewVoicing) =>
  change(store, (library) => withShape(library, id, made))

export const renameVoicing = (store: VoicingsStore, id: string, name: string) =>
  change(store, (library) => renamed(library, id, name))

export const duplicateVoicing = (store: VoicingsStore, id: string, name: string) =>
  change(store, (library) => duplicated(library, id, name))

export const moveVoicings = (store: VoicingsStore, ids: readonly string[], folder: string | null) =>
  change(store, (library) => moved(library, ids, folder))

export const tagVoicings = (store: VoicingsStore, ids: readonly string[], tag: string) =>
  change(store, (library) => tagged(library, ids, tag))

export function deleteVoicings(store: VoicingsStore, ids: readonly string[]): () => void {
  const gone = placesOf(store.getState(), ids)
  change(store, (library) => without(library, ids))
  return () => change(store, (library) => putBack(library, gone))
}
