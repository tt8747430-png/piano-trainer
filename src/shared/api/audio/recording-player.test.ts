import { describe, expect, it, vi } from 'vitest'
import { createRecordingPlayer, type RecordingVoice } from './recording-player'

function heard(now: number) {
  const changes: Parameters<RecordingVoice['play']>[0][] = []
  const voice: RecordingVoice = {
    play: (change) => void changes.push(change),
    pause: () => undefined,
    volume: () => undefined,
    close: () => undefined,
  }
  const player = createRecordingPlayer({ now: () => now, voiceFor: async () => voice })
  return { player, changes }
}

const PLAY = {
  legs: [
    { at: 10, offset: 1, rate: 1 },
    { at: 14, offset: 5, rate: 0.5 },
  ],
  until: 30,
  semitones: 0,
}

describe('the recording player', () => {
  it('schedules each leg of the synced recording at its own rate', async () => {
    const { player, changes } = heard(9)
    player.play('a.m4a', PLAY)
    await Promise.resolve()
    await Promise.resolve()
    expect(changes).toEqual([
      { output: 10, input: 1, rate: 1, semitones: 0 },
      { output: 14, input: 5, rate: 0.5, semitones: 0 },
    ])
    player.stop()
  })

  it('joins a play already under way inside the leg it has reached', async () => {
    const { player, changes } = heard(16)
    player.play('a.m4a', PLAY)
    await Promise.resolve()
    await Promise.resolve()
    expect(changes).toEqual([{ output: 16, input: 6, rate: 0.5, semitones: 0 }])
    player.stop()
  })
})

describe('a recording that did not load', () => {
  it.each<[string, () => Promise<RecordingVoice | null>]>([
    ['is missing', () => Promise.resolve(null)],
    ['failed', () => Promise.reject(new Error('offline'))],
  ])(
    'is asked for again on the next play when it %s, and its play ends in time',
    async (_, first) => {
      vi.useFakeTimers()
      let now = 9
      let asked = 0
      const changes: number[] = []
      const voice: RecordingVoice = {
        play: ({ output }) => void changes.push(output),
        pause: () => undefined,
        volume: () => undefined,
        close: () => undefined,
      }
      const player = createRecordingPlayer({
        now: () => now,
        voiceFor: () => (asked++ === 0 ? first() : Promise.resolve(voice)),
      })
      player.play('a.m4a', PLAY)
      now = 31
      await vi.advanceTimersByTimeAsync(100)
      expect(player.playing).toBe(false)
      now = 9
      player.play('a.m4a', PLAY)
      await vi.advanceTimersByTimeAsync(0)
      expect(changes).toEqual([10, 14])
      player.stop()
      vi.useRealTimers()
    },
  )
})

it('keeps only the recording that plays and the one before it', async () => {
  const closed: string[] = []
  const player = createRecordingPlayer({
    now: () => 9,
    voiceFor: async (src) => ({
      play: () => undefined,
      pause: () => undefined,
      volume: () => undefined,
      close: () => void closed.push(src),
    }),
  })
  for (const src of ['a.m4a', 'b.m4a', 'c.m4a']) {
    player.play(src, PLAY)
    await new Promise((done) => setTimeout(done))
  }
  expect(closed).toEqual(['a.m4a'])
  player.stop()
})
