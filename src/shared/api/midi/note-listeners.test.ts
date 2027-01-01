import { expect, it } from 'vitest'
import { midi } from '@piano/music'
import { createNoteListeners } from './note-listeners'

it('gives the keys struck to the one that hears them alone, and every key let go to all', () => {
  const notes = createNoteListeners()
  const heard: string[] = []
  const told = (who: string) => (event: { readonly on: boolean }) =>
    heard.push(`${who} ${event.on ? 'down' : 'up'}`)
  const key = (on: boolean) =>
    notes.emit({ midi: midi(60), on, velocity: 80, time: 0, device: 'P-45' })
  notes.add(told('page'))
  notes.add(told('sound'), 'always')
  const leave = notes.add(told('search'), 'alone')
  key(true)
  key(false)
  expect(heard.splice(0)).toEqual(['sound down', 'search down', 'page up', 'sound up', 'search up'])
  leave()
  key(true)
  expect(heard).toEqual(['page down', 'sound down'])
})
