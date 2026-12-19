import { describe, expect, it } from 'vitest'
import { createRecordingPlayer, type RecordingVoice } from './recording-player'

function heard(now: number) {
  const changes: Parameters<RecordingVoice['play']>[0][] = []
  const voice: RecordingVoice = {
    play: (change) => void changes.push(change),
    pause: () => undefined,
    volume: () => undefined,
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
