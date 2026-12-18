import { savedCollectionItems, type CollectionSource } from '@/entities/library/@x/voicing-library'
import { filed, renamedCollection, withCollection, withoutCollection } from './library'
import type { VoicingsStore } from './store'

export function voicingCollectionSource(store: VoicingsStore): CollectionSource<'voicings'> {
  const held = (id: string) => store.getState().collections.some((each) => each.id === id)
  return {
    items: savedCollectionItems(() => store.getState().collections),
    subscribe: (listener) => store.subscribe(listener),
    editing: {
      rename: (id, name) => {
        const next = renamedCollection(store.getState(), id, name)
        if (next) store.setState(next)
        return next !== null
      },
      setLook: () => false,
      remove: (id) => {
        if (!held(id)) return false
        store.setState((library) => withoutCollection(library, id))
        return true
      },
      hold: (id, items) => {
        if (!held(id)) return false
        store.setState((library) => filed(library, items, id))
        return true
      },
    },
    making: {
      create: ({ name, items = [] }) => {
        const made = withCollection(store.getState(), name, items)
        if (made) store.setState(made.library)
        return made?.id ?? null
      },
    },
  }
}
