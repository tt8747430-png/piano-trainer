import { expect, it } from 'vitest'
import { playedOf } from './played'
import { NO_RECORDINGS, UNSYNCED } from './types'

const recording = (id: string) => ({ id, src: `${id}.m4a`, sync: UNSYNCED })
const song = { recordings: [recording('r1'), recording('r2')], defaultRecording: 'r2' }

it('plays the recording the learner chose, the song’s own default otherwise', () => {
  const mine = [recording('mine')]
  expect(playedOf(song, NO_RECORDINGS)?.id).toBe('r2')
  expect(playedOf(song, { added: mine, chosen: 'mine' })?.id).toBe('mine')
  expect(playedOf(song, { added: mine, chosen: 'r1' })?.id).toBe('r1')
  expect(playedOf(song, { added: mine, chosen: 'gone' })?.id).toBe('r2')
  expect(playedOf({}, { added: mine })?.id).toBe('mine')
  expect(playedOf({}, NO_RECORDINGS)).toBeUndefined()
})
