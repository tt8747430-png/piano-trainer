import {
  duplicated,
  moved,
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

export const moveVoicing = (store: VoicingsStore, id: string, folder: string | null) =>
  change(store, (library) => moved(library, id, folder))

export const tagVoicing = (store: VoicingsStore, id: string, tag: string) =>
  change(store, (library) => tagged(library, id, tag))

export function deleteVoicing(store: VoicingsStore, id: string): () => void {
  const at = store.getState().voicings.findIndex((each) => each.id === id)
  const gone = store.getState().voicings[at]
  change(store, (library) => without(library, id))
  return () =>
    change(store, (library) =>
      !gone || library.voicings.some((each) => each.id === id)
        ? library
        : {
            ...library,
            voicings: [...library.voicings.slice(0, at), gone, ...library.voicings.slice(at)],
          },
    )
}
