import { act } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { midi } from '@piano/music'
import { tappedLine } from '@/shared/lib/exercise/testing'
import { practising, pretendAudio } from './testing/practising'

beforeEach(() => {
  vi.useFakeTimers({ now: 0 })
  vi.stubGlobal('Worker', undefined)
})
afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

const TICK_S = 0.025

function timed() {
  const pretend = pretendAudio()
  const step = () =>
    act(async () => {
      pretend.clock.now += TICK_S
      await vi.advanceTimersByTimeAsync(TICK_S * 1000)
    })
  const wait = async (seconds: number) => {
    for (let passed = 0; passed < seconds - TICK_S / 2; passed += TICK_S) await step()
  }
  return { ...pretend, wait }
}

describe('waiting for the learner', () => {
  it('counts no pause on long notes played in time, and one when a note comes late', async () => {
    const { audio, wait } = timed()
    const { practice } = await practising(audio, tappedLine('C5@0 D5@4 E5@8 F5@12'))
    await act(async () => practice.current.play())
    for (const [key, held] of [
      [72, 4],
      [74, 4],
      [76, 7],
    ] as const) {
      await act(async () => practice.current.press(midi(key), null))
      await wait(held)
    }
    expect(practice.current.state.pauses).toEqual({})
    await act(async () => practice.current.press(midi(77), null))
    await wait(0.3)
    expect(practice.current.state.lastPassPauses).toEqual({ 3: 1 })
  })

  it('plays the other hand in time after the learner’s note', async () => {
    const { audio, wait, notes } = timed()
    const song = tappedLine('C5@0 C3@0/lh D3@1/lh E3@2/lh D5@4')
    const { practice } = await practising(audio, song)
    await act(async () => practice.current.play())
    await act(async () => practice.current.press(midi(72), null))
    await wait(3)
    const from = notes[0]?.at ?? 0
    expect(notes.map(({ key, at }) => [key, Math.round(at - from)])).toEqual([
      [48, 0],
      [50, 1],
      [52, 2],
    ])
  })

  it('plays at once the rest that is jumped to', async () => {
    const { audio, wait, notes, clock } = timed()
    const song = tappedLine('C3@0/lh D3@4/lh E3@8/lh C5@12')
    const { practice } = await practising(audio, song)
    await act(async () => practice.current.play())
    await wait(1)
    await act(async () => practice.current.jumpToBeatGroup(2))
    expect(notes.at(-1)).toEqual({ key: 52, at: expect.closeTo(clock.now + 0.1) })
  })
})

it('silences the other hand’s long note when another mode is chosen', async () => {
  const { audio, wait } = timed()
  const stop = vi.spyOn(audio, 'stop')
  const { practice, change } = await practising(audio, tappedLine('C3@0/lh C5@1 D5@4'))
  await act(async () => practice.current.play())
  await wait(1)
  await act(async () => practice.current.press(midi(72), null))
  stop.mockClear()
  await act(async () => change({ mode: 'listen' }))
  expect(practice.current.state.playing).toBe(false)
  expect(stop).toHaveBeenCalled()
})

it.each(['listen', 'follow'] as const)(
  'stops %s at once, so what sounds next is not cut off',
  async (mode) => {
    const { audio, wait } = timed()
    const song = tappedLine('C5@0 C3@0/lh D5@4')
    const { practice } = await practising(audio, song, { mode })
    await act(async () => practice.current.play())
    await wait(1)
    const countIn = await act(async () => {
      practice.current.stop()
      return audio.play([{ kind: 'click', at: 0, accent: true }], audio.now())
    })
    expect(practice.current.state.playing).toBe(false)
    expect(audio.isPlaying(countIn)).toBe(true)
  },
)

describe('a setting changed while the music plays', () => {
  it('goes on from the beat that sounds, with no second count-in', async () => {
    const { audio, wait } = timed()
    const { practice, change } = await practising(audio, tappedLine('C5@0 D5@4'), {
      mode: 'listen',
    })
    await act(async () => practice.current.play())
    await wait(3.1)
    await act(async () => change({ metronome: true }))
    await wait(1.3)
    expect(practice.current.state.beatGroup).toBe(1)
  })

  it('leaves a Rhythm run alone when it is the metronome', async () => {
    const { audio, wait, notes, clicks } = timed()
    const { practice, change } = await practising(audio, tappedLine('C5@0 D5@1 E5@2'), {
      mode: 'rhythm',
    })
    await act(async () => practice.current.play())
    await wait(5)
    const sounded = [notes.length, clicks.length]
    await act(async () => change({ metronome: true }))
    expect([notes.length, clicks.length]).toEqual(sounded)
  })

  it('keeps the count-in when the loop arrives before the music has begun', async () => {
    const { audio, wait } = timed()
    const { practice, change } = await practising(audio, tappedLine('C5@0 D5@4 E5@8'), {
      mode: 'rhythm',
    })
    await act(async () => practice.current.play())
    await act(async () => change({ loop: { first: 1, last: 1 } }))
    await wait(0.2)
    expect(practice.current.counting).toBe(4)
  })

  it('calls off a Play still waiting for its sounds when the mode changes', async () => {
    const loading: (() => void)[] = []
    const { audio } = timed()
    const need = () => new Promise<void>((loaded) => loading.push(loaded))
    const { practice, change } = await practising({ ...audio, need }, tappedLine('C5@0 D5@1'))
    await act(async () => practice.current.play())
    await act(async () => change({ mode: 'listen' }))
    await act(async () => loading.forEach((loaded) => loaded()))
    expect(practice.current.state.playing).toBe(false)
  })
})
