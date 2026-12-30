import { expect, it, vi } from 'vitest'
import { createPiecesStore } from '@/entities/piece'
import { createMemoryStorage } from '@/shared/lib'
import {
  deleteTrack,
  editTrack,
  holdTrack,
  markOpened,
  saveInHandAs,
  setTrackTempo,
  watchInHand,
} from './chord-tracks'

const opened = () => {
  const store = createPiecesStore({ storage: createMemoryStorage(), otherTabs: new EventTarget() })
  const { inHand } = store.getState().chordTracks
  holdTrack(store, { ...inHand, name: 'I – V' })
  const changed = vi.fn()
  const stop = watchInHand(store)(changed)
  return { store, changed, stop }
}

it('reports a change of the sheet in hand, so an Undo never throws it away', () => {
  const { store, changed } = opened()
  const { key, meter } = store.getState().chordTracks.inHand
  editTrack(store, undefined, { key, meter, lines: ['C G'] })
  expect(changed).toHaveBeenCalled()
})

it('reports a new tempo, and nothing that leaves the sheet as it is', () => {
  const { store, changed, stop } = opened()
  markOpened(store, 'song-1')
  expect(changed).not.toHaveBeenCalled()
  setTrackTempo(store, undefined, 140)
  expect(changed).toHaveBeenCalledTimes(1)
  stop()
  setTrackTempo(store, undefined, 150)
  expect(changed).toHaveBeenCalledTimes(1)
})

it('puts a deleted sheet back among the recent ones, at the place it had', () => {
  const { store } = opened()
  const id = saveInHandAs(store, 'Evening', store.getState().chordTracks.inHand) ?? ''
  markOpened(store, 'song-1')
  markOpened(store, id)
  markOpened(store, 'song-2')
  const before = store.getState()
  const undo = deleteTrack(store, id)
  expect(store.getState().chordTracks.recent).not.toContain(id)
  undo?.()
  expect(store.getState().chordTracks).toEqual(before.chordTracks)
  expect(store.getState().songs).toEqual(before.songs)
})
