import type { RecordingPlay, Sound } from '@/shared/lib/schedule'
import { createLiveVoice } from './live-voice'
import { createSoundingKeys } from './sounding'
import {
  PLAY_DELAY,
  type AudioOutput,
  type LiveEvent,
  type NoteOutput,
  type Room,
  type SoundGain,
} from './types'

export interface FakeAudio extends AudioOutput {
  readonly unlocks: number
  readonly primes: number
  readonly played: readonly {
    readonly sounds: readonly Sound[]
    readonly at: number
    readonly gain?: SoundGain
  }[]
  readonly stops: number
  readonly voice: readonly LiveEvent[]
  readonly notesOut: NoteOutput | null
  readonly loadedRecordings: readonly string[]
  readonly heardIn: Room
  readonly recordings: readonly {
    readonly src: string
    readonly play: RecordingPlay
    readonly volume?: () => number
  }[]
  setNow(seconds: number): void
}

export function createFakeAudio(): FakeAudio {
  let clock = 0
  let unlocks = 0
  let primes = 0
  let stops = 0
  const played: { sounds: readonly Sound[]; at: number; gain?: SoundGain }[] = []
  const loadedRecordings: string[] = []
  const recordings: { src: string; play: RecordingPlay; volume?: () => number }[] = []
  const voice: LiveEvent[] = []
  let notesOut: NoteOutput | null = null
  let room: Room = 'off'
  const keys = createSoundingKeys({ now: () => clock })
  const live = createLiveVoice({ strike() {}, silence() {}, changed: keys.setLive })
  return {
    async unlock() {
      unlocks++
    },
    prime() {
      primes++
    },
    play(sounds, at, gain) {
      const start = at ?? clock + PLAY_DELAY
      played.push(gain ? { sounds, at: start, gain } : { sounds, at: start })
      return keys.add(sounds, start)
    },
    stop() {
      stops++
      keys.clear()
    },
    press(key, velocity) {
      voice.push({ kind: 'press', midi: key, velocity })
      live.press(key, velocity)
    },
    release(key) {
      voice.push({ kind: 'release', midi: key })
      live.release(key)
    },
    pedal(pedal, down) {
      voice.push({ kind: 'pedal', pedal, down })
      live.pedal(pedal, down)
    },
    pedals: live.pedals,
    notesTo(output) {
      notesOut = output
    },
    bounce: () => Promise.resolve(null),
    room(next) {
      room = next
    },
    loadRecording(src) {
      loadedRecordings.push(src)
    },
    playRecording(src, play, volume) {
      recordings.push(volume ? { src, play, volume } : { src, play })
    },
    now: () => clock,
    audioTimeAt: (pageTime) => clock + (pageTime - performance.now()) / 1000,
    sounding: keys.current,
    struck: keys.struck,
    live: keys.live,
    isPlaying: keys.isPlaying,
    onSounding: keys.subscribe,
    setNow(seconds) {
      clock = seconds
      keys.update()
    },
    get unlocks() {
      return unlocks
    },
    get primes() {
      return primes
    },
    get played() {
      return played
    },
    get stops() {
      return stops
    },
    get voice() {
      return voice
    },
    get notesOut() {
      return notesOut
    },
    get heardIn() {
      return room
    },
    get loadedRecordings() {
      return loadedRecordings
    },
    get recordings() {
      return recordings
    },
  }
}
