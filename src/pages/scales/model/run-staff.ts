import type { ScaleStaffSettings } from '@/entities/settings'
import type { Hand, Midi, PlacedTone } from '@piano/music'
import type { TimedMusic, TimedNote } from '@piano/music/notation'

export interface RunStaffWords {
  readonly tonic: string
  readonly leading: string
  readonly lower: string
  readonly upper: string
  readonly characteristic: string
}

export function runStaff(
  music: TimedMusic,
  hand: Hand,
  placed: readonly PlacedTone[],
  layers: ScaleStaffSettings,
  words: RunStaffWords,
  characteristic?: string,
  compared?: ReadonlyMap<string, string>,
): TimedMusic {
  const any = layers.tonic || layers.tetrachords
  if (!any && characteristic === undefined && !compared?.size) return music
  const degrees = new Map<Midi, string>(placed.map((key) => [key.midi, key.tone.degree]))
  const sevens = new Set(placed.map((key) => key.tone.pitchClass)).size === 7
  const own = music.notes
    .map((note, index) => ({ note, index }))
    .filter(({ note }) => note.hand === hand)
    .sort((a, b) => a.note.startTick - b.note.startTick)
  const notes: TimedNote[] = [...music.notes]
  own.forEach(({ note, index }, at) => {
    const degree = degrees.get(note.midi)
    const next = own[at + 1]?.note
    const named =
      layers.tonic && degree === '1'
        ? words.tonic
        : layers.tonic && degree === '7'
          ? words.leading
          : undefined
    const half =
      layers.tetrachords && sevens && next && next.midi > note.midi
        ? degree === '1'
          ? words.lower
          : degree === '5'
            ? words.upper
            : undefined
        : undefined
    const special =
      characteristic !== undefined && degree === characteristic ? words.characteristic : undefined
    const other = degree === undefined ? undefined : compared?.get(degree)
    const text = [other, special, named, half].filter(Boolean).join(' · ') || undefined
    notes[index] = {
      ...note,
      marks: {
        ...note.marks,
        ...(text ? { text } : {}),
      },
    }
  })
  return { ...music, notes }
}
