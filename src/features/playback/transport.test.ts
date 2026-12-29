import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { PLAY_DELAY } from '@/shared/api/audio'
import { tappedLine } from '@/shared/lib/exercise/testing'
import { startTransport } from './transport'

const SONG = tappedLine('C4@0/rh D4@1/rh E4@2/rh')
const NEW_KEY_DOWN = PLAY_DELAY + 1.001

let now = 0
let listeners = new Set<() => void>()
const keysChange = () => {
  for (const listener of listeners) listener()
}
const audio = {
  now: () => now,
  play: vi.fn(() => ({ from: 0, until: 0 })),
  playRecording: () => undefined,
  stop: keysChange,
  onSounding: (onChange: () => void) => {
    listeners.add(onChange)
    return () => void listeners.delete(onChange)
  },
}
const on = { reach: vi.fn(), tempo: vi.fn(), count: vi.fn(), end: vi.fn() }

const begin = () =>
  startTransport(
    audio,
    SONG,
    {
      tempo: 60,
      hands: { rh: true, lh: true, staff: true },
      range: { from: 0, to: SONG.totalTicks },
      fromTick: 0,
      countIn: false,
      metronome: false,
    },
    on,
    { recording: null, mix: () => ({}) },
  )

beforeEach(() => {
  vi.useFakeTimers({ now: 0 })
  now = 0
  listeners = new Set()
  vi.clearAllMocks()
})
afterEach(() => void vi.useRealTimers())

it('moves to a beat the moment its keys go down, not at its next look', () => {
  begin()
  now = NEW_KEY_DOWN
  keysChange()
  expect(on.reach).toHaveBeenLastCalledWith(1)
})

it('says nothing more once it is stopped', () => {
  const transport = begin()
  now = NEW_KEY_DOWN
  transport.stop()
  expect(on.reach).not.toHaveBeenCalled()
})
