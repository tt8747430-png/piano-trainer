import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import type { Played } from '@/entities/take'
import type { AudioOutput } from '@/shared/api/audio'
import { pretendKeyboard } from '@/shared/api/midi/testing/port'
import { midi } from '@piano/music'
import { startRecorder } from './recorder'

beforeEach(() => vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval', 'performance'] }))
afterEach(() => vi.useRealTimers())

const seconds = () => performance.now() / 1000
const silent: Pick<AudioOutput, 'now' | 'audioTimeAt' | 'play' | 'stop'> = {
  now: seconds,
  audioTimeAt: (time) => time / 1000,
  play: () => ({ from: 0, until: 0 }),
  stop: () => undefined,
}

function recording() {
  const keyboard = pretendKeyboard()
  let played: Played | null = null
  const session = startRecorder(
    silent,
    keyboard.port,
    {
      bars: [{ startTick: 0, beats: 4 }],
      meter: '4/4',
      from: 0,
      tempo: 60,
      room: 100,
      tune: [],
      along: { click: false, tune: false },
      countIn: 0,
    },
    { progress: () => undefined, ended: (take) => (played = take) },
    { 'Pretend keyboard': 100 },
  )
  const end = () => {
    session.stop()
    return played
  }
  return { keyboard, end }
}

it('takes a late keyboard’s delay off its pedal as off its keys', () => {
  const { keyboard, end } = recording()
  vi.advanceTimersByTime(1000)
  keyboard.press(midi(60))
  keyboard.pedal('sustain', true)
  vi.advanceTimersByTime(1000)
  keyboard.pedal('sustain', false)
  keyboard.lift(midi(60))
  expect(end()).toMatchObject({
    notes: [{ at: 0, held: 1000 }],
    pedals: [{ pedal: 'sustain', down: 0, up: 1000 }],
  })
})

it('records one pedal until the last of two keyboards lets it go', () => {
  const { keyboard, end } = recording()
  keyboard.press(midi(60))
  keyboard.pedal('sustain', true)
  vi.advanceTimersByTime(1000)
  keyboard.pedal('sustain', true, 'Lower')
  keyboard.pedal('sustain', false, 'Lower')
  vi.advanceTimersByTime(1000)
  keyboard.pedal('sustain', false)
  keyboard.lift(midi(60))
  expect(end()).toMatchObject({ pedals: [{ pedal: 'sustain', down: 0, up: 2000 }] })
})
