import type { NoteEvent, NoteHearing } from './types'

type Listener = (event: NoteEvent) => void

export function createNoteListeners() {
  const listeners = new Map<symbol, { readonly listener: Listener; readonly hears: NoteHearing }>()
  return {
    add(listener: Listener, hears: NoteHearing = 'in-turn'): () => void {
      const id = Symbol()
      listeners.set(id, { listener, hears })
      return () => {
        listeners.delete(id)
      }
    },
    emit(event: NoteEvent): void {
      const all = [...listeners.values()]
      const alone = all.findLast(({ hears }) => hears === 'alone')
      for (const each of all)
        if (!event.on || !alone || each === alone || each.hears === 'always') each.listener(event)
    },
  }
}
