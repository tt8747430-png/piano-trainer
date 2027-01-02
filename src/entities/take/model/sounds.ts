import type { Midi } from '@piano/music'
import {
  damp,
  QUIET_DAMPER,
  SOFT_GAIN,
  velocityGain,
  type DamperEvent,
  type NoteSound,
} from '@/shared/lib/schedule'
import type { PedalPress, Take, TakeNote } from './types'

const TURN = { pedalUp: 0, pedalDown: 1, release: 2, strike: 3, catch: 4, touch: 5 } as const

type Played = { readonly at: number; readonly turn: number } & (
  | { readonly does: DamperEvent & { readonly kind: 'pedal' } }
  | { readonly strikes: TakeNote }
  | { readonly lets: TakeNote }
)

const keysPlayed = (note: TakeNote): Played[] => [
  { at: note.at, turn: TURN.strike, strikes: note },
  {
    at: note.at + note.held,
    turn: note.held > 0 ? TURN.release : TURN.touch,
    lets: note,
  },
]

const pedalPlayed = ({ pedal, down, up }: PedalPress): Played[] =>
  up > down
    ? [
        {
          at: down,
          turn: pedal === 'sostenuto' && down > 0 ? TURN.catch : TURN.pedalDown,
          does: { kind: 'pedal', pedal, down: true },
        },
        { at: up, turn: TURN.pedalUp, does: { kind: 'pedal', pedal, down: false } },
      ]
    : []

function takeSounds({ notes, pedals, length }: Take): NoteSound[] {
  const longestLast = notes.toSorted((a, b) => a.held - b.held)
  const played = [...longestLast.flatMap(keysPlayed), ...pedals.flatMap(pedalPlayed)].sort(
    (a, b) => a.at - b.at || a.turn - b.turn,
  )
  const sounds: NoteSound[] = []
  const ringing = new Map<Midi, { readonly note: TakeNote; readonly soft: boolean }>()
  let damper = QUIET_DAMPER

  const stop = (key: Midi, at: number) => {
    const struck = ringing.get(key)
    if (!struck) return
    ringing.delete(key)
    const gain = velocityGain(struck.note.velocity)
    sounds.push({
      kind: 'note',
      midi: key,
      at: struck.note.at / 1000,
      duration: (at - struck.note.at) / 1000,
      velocity: struck.soft ? gain * SOFT_GAIN : gain,
    })
  }
  const apply = (event: DamperEvent, at: number) => {
    const next = damp(damper, event)
    damper = next.damper
    for (const key of next.stopped) stop(key, at)
  }

  for (const event of played) {
    if ('does' in event) apply(event.does, event.at)
    else if ('strikes' in event) {
      const note = event.strikes
      if (ringing.get(note.midi)?.note.at === note.at) ringing.delete(note.midi)
      else stop(note.midi, event.at)
      apply({ kind: 'press', midi: note.midi }, event.at)
      ringing.set(note.midi, { note, soft: damper.pedals.soft })
    } else if (ringing.get(event.lets.midi)?.note === event.lets)
      apply({ kind: 'release', midi: event.lets.midi }, event.at)
  }
  for (const key of [...ringing.keys()]) stop(key, length)
  return sounds.sort((a, b) => a.at - b.at || a.midi - b.midi)
}

export function takeSoundsFrom(take: Take, fromMs: number): NoteSound[] {
  const from = fromMs / 1000
  return takeSounds(take)
    .filter((sound) => sound.at >= from)
    .map((sound) => ({ ...sound, at: sound.at - from }))
}
