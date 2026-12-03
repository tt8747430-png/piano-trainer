import type { Midi } from '@/shared/lib/music'
import type { PedalKind, RecordingPlay, Sound } from '@/shared/lib/schedule'

/** What a hand does to the live voice: what the fake audio records. */
export type LiveEvent =
  | { readonly kind: 'press'; readonly midi: Midi; readonly velocity: number }
  | { readonly kind: 'release'; readonly midi: Midi }
  | { readonly kind: 'pedal'; readonly pedal: PedalKind; readonly down: boolean }

/**
 * How loud a sound plays, asked as it is about to sound (ADR 0105): a share of its own loudness (a
 * note's velocity, a click's), 0 leaving it out.
 */
export type SoundGain = (sound: Sound) => number

/**
 * The space the sound is heard in (Flat's Audio › Room): none, or a studio's, a hall's or a
 * cathedral's reverberation, each longer and wetter than the last.
 */
export const ROOMS = ['off', 'studio', 'hall', 'cathedral'] as const
export type Room = (typeof ROOMS)[number]

/** One call to `play()`: the port says whether it still sounds (`isPlaying`). */
export interface PlayHandle {
  /** When it starts on the audio clock: its sounds' `at` counts from here. */
  readonly from: number
  /** When its last note ends on the audio clock. */
  readonly until: number
}

/** A keyboard's speaker the app's notes can sound on: times on the page's clock, in milliseconds. */
export interface NoteOutput {
  noteOn(midi: Midi, velocity: number, pageTime: number): void
  noteOff(midi: Midi, pageTime: number): void
  /** The sustain pedal (control 64) pressed or let up (ADR 0034). */
  sustain(down: boolean, pageTime: number): void
  /** Drops what is queued, where the output can. */
  clear(): void
}

/** Where the app's sound goes. Built once in app/composition-root.ts, reached through useServices(). */
export interface AudioOutput {
  /**
   * On a gesture that is about to sound (Play, a key): resumes audio a browser started or put back in
   * suspension (iOS after a call), inside the gesture as iOS asks. Does nothing once audio runs.
   */
  unlock(): Promise<void>
  /**
   * On any gesture: readies audio before it has ever run, so the first sound is not late. Once it has
   * run, does nothing: a tap on a menu never takes the output back from another app.
   */
  prime(): void
  /**
   * Plays sounds whose `at` counts from `at` on the audio clock (by default just after now); returns
   * their play. Each sounds as loud as `gain` says as it comes to sound, so a change is heard from
   * the next sound on; at full where none is given.
   */
  play(sounds: readonly Sound[], at?: number, gain?: SoundGain): PlayHandle
  /**
   * Silences what sounds, recordings too, and drops what is queued: every play stops playing. The
   * live voice is a hand's: a key it holds ends when it is let go.
   */
  stop(): void
  /**
   * The live voice: a key struck at `velocity` (1–127) sounds until it is let
   * go, or on under the pedals; struck again, it stops first.
   */
  press(key: Midi, velocity: number): void
  release(key: Midi): void
  /**
   * A source puts `pedal` down or lets it up: each down is paired with its own up, and the pedal is
   * down while any source holds it.
   */
  pedal(pedal: PedalKind, down: boolean): void
  /** The pedals now: the same object until one changes. */
  pedals(): Readonly<Record<PedalKind, boolean>>
  /**
   * The scheduled notes sound on `output` instead of the browser: the click
   * and a recording stay in the browser, and so does the live voice; null: the browser again.
   */
  notesTo(output: NoteOutput | null): void
  /**
   * Renders `sounds` (their `at` from 0) offline into `seconds` of audio, each as loud as `gain`
   * says, on the instruments the screen plays: null where the browser cannot render or a sound's sample cannot be had.
   */
  bounce(sounds: readonly Sound[], seconds: number, gain?: SoundGain): Promise<AudioBuffer | null>
  /**
   * The room everything sounds in from now on, the notes, the click and a recording alike, a bounce
   * too; 'off' at first.
   */
  room(room: Room): void
  /** Readies a recording (fetched whole) so a Play can start it at once. */
  loadRecording(src: string): void
  /**
   * Plays a recording from `play.offset` at `play.rate`, from `play.at` on the audio clock until
   * `play.until`, as loud as `volume` says as it plays (0 to 1; at full where none is given).
   */
  playRecording(src: string, play: RecordingPlay, volume?: () => number): void
  /** The audio clock in seconds; 0 before there is any. */
  now(): number
  /**
   * What the audio clock was being heard at, at `pageTime` (milliseconds on the page's clock,
   * `performance.now()`'s): where a key struck then falls against what sounded. Before there is any
   * audio clock, the page's own in seconds.
   */
  audioTimeAt(pageTime: number): number
  /** The keys the app's music is sounding now: the same set until they change. */
  sounding(): ReadonlySet<Midi>
  /** The keys sounding now that were struck last (spotlight): the same set until they change. */
  struck(): ReadonlySet<Midi>
  /**
   * The keys the live voice sounds now: a hand's, and the ones the pedals hold after it let go. The
   * same set until they change.
   */
  live(): ReadonlySet<Midi>
  /** Whether a play has a note sounding or still to come: false once its last note ends or stop() cuts it off. */
  isPlaying(play: PlayHandle): boolean
  /**
   * Calls `onChange` whenever the keys sounding or struck change, a play ends, stop() runs or a pedal
   * moves; returns what stops it.
   */
  onSounding(onChange: () => void): () => void
}

/** How long after now sounds start when no time is given: enough to schedule them all. */
export const PLAY_DELAY = 0.1
