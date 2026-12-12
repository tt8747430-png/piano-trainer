import type { ScaleStaffSettings } from '@/entities/settings'
import type { Hand, Midi, PlacedTone } from '@/shared/lib/music'
import type { TimedMusic, TimedNote } from '@/shared/lib/notation'
import type { StaffMarks } from './scale-view'

export interface RunStaffWords {
  readonly whole: string
  readonly half: string
  readonly wholeAndHalf: string
  readonly tonic: string
  readonly leading: string
  readonly lower: string
  readonly upper: string
  readonly characteristic: string
}

function stepName(semitones: number, words: RunStaffWords): string | undefined {
  if (semitones === 1) return words.half
  if (semitones === 2) return words.whole
  if (semitones === 3) return words.wholeAndHalf
  return undefined
}

export function runStaff(
  music: TimedMusic,
  hand: Hand,
  placed: readonly PlacedTone[],
  marks: StaffMarks,
  layers: ScaleStaffSettings,
  words: RunStaffWords,
  characteristic?: string,
  compared?: ReadonlyMap<string, string>,
): TimedMusic {
  const any = marks !== 'fingers' || layers.tonic || layers.tetrachords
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
    const step = next ? stepName(Math.abs(next.midi - note.midi), words) : undefined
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
        ...(marks === 'degrees' && degree ? { numeral: degree } : {}),
        ...(marks === 'steps' && step ? { step } : {}),
        ...(text ? { text } : {}),
      },
    }
  })
  return { ...music, notes }
}
