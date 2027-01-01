import type { LyricsStaff } from '@/entities/piece'
import type { MidiFile, MidiLyric } from '@/shared/lib/read-midi-file'
import { TICKS_PER_BEAT, type Syllable, type Tick } from '@piano/music'
import type { PlacedNote } from '@piano/music/arrangement'

const REACH = TICKS_PER_BEAT / 4
const ONLY_JOINS = /^[-_\s]*$/

export const isNear = (one: Tick, other: Tick): boolean => Math.abs(one - other) <= REACH

export interface SungLine {
  readonly place: LyricsStaff
  readonly tracks: readonly number[]
  readonly notes: readonly PlacedNote[]
}

interface SungWords {
  readonly on: ReadonlyMap<PlacedNote, readonly (Syllable | null)[]>
  readonly place: LyricsStaff | undefined
  readonly missed: number
}

interface PlacedSyllable {
  readonly tick: Tick
  readonly verse: number
  readonly syllable: Syllable
}

function versesOf(lyrics: readonly MidiLyric[]): MidiLyric[][] {
  const verses: MidiLyric[][] = []
  const sungAt = new Map<number, number>()
  for (const lyric of lyrics) {
    const verse = sungAt.get(lyric.tick) ?? 0
    if (!ONLY_JOINS.test(lyric.text)) sungAt.set(lyric.tick, verse + 1)
    const lines = verses[verse] ?? []
    verses[verse] = lines
    lines.push(lyric)
  }
  return verses
}

function syllablesOf(
  lyrics: readonly MidiLyric[],
  tickOf: (fileTick: number) => Tick,
): PlacedSyllable[] {
  const spaced = lyrics.some(({ text }) => /\s/.test(text))
  return versesOf(lyrics).flatMap((lines, verse) =>
    lines.flatMap(({ tick, text }, i): PlacedSyllable[] => {
      if (ONLY_JOINS.test(text)) return []
      const words = text.replaceAll(/\s+/g, ' ').trim()
      const next = lines[i + 1]
      const runsOn = spaced && next !== undefined && !/\s$/.test(text) && !/^\s/.test(next.text)
      return [
        {
          tick: tickOf(tick),
          verse,
          syllable: {
            text: words.replace(/-$/, ''),
            hyphen: words.endsWith('-') || runsOn,
            held: 0,
          },
        },
      ]
    }),
  )
}

const stretchOf = (tick: Tick) => Math.round(tick / REACH)

function nearestIn(notes: readonly PlacedNote[]): (tick: Tick) => PlacedNote | undefined {
  const stretches = new Map<number, PlacedNote[]>()
  for (const note of notes) {
    const stretch = stretches.get(stretchOf(note.startTick)) ?? []
    stretches.set(stretchOf(note.startTick), stretch)
    stretch.push(note)
  }
  return (tick) =>
    [-1, 0, 1]
      .flatMap((beside) => stretches.get(stretchOf(tick) + beside) ?? [])
      .filter((note) => isNear(note.startTick, tick))
      .toSorted(
        (a, b) => Math.abs(a.startTick - tick) - Math.abs(b.startTick - tick) || b.midi - a.midi,
      )[0]
}

export function wordsOnNotes(
  lyrics: MidiFile['lyrics'],
  lines: readonly SungLine[],
  tickOf: (fileTick: number) => Tick,
): SungWords {
  const on = new Map<PlacedNote, (Syllable | null)[]>()
  const sungIn = new Map<LyricsStaff, number>()
  const searched = lines.map((line) => ({ ...line, near: nearestIn(line.notes) }))
  let missed = 0
  for (const track of new Set(lyrics.map((lyric) => lyric.track))) {
    const syllables = syllablesOf(
      lyrics.filter((lyric) => lyric.track === track),
      tickOf,
    )
    const own = searched.filter((line) => line.tracks.includes(track))
    const [best] = (own.length > 0 ? own : searched)
      .map(({ place, near }) => ({
        place,
        sung: syllables.flatMap((each) => {
          const note = near(each.tick)
          return note ? [{ ...each, note }] : []
        }),
      }))
      .toSorted((a, b) => b.sung.length - a.sung.length)
    const sung = best?.sung ?? []
    missed += syllables.length - sung.length
    if (best && sung.length > 0) sungIn.set(best.place, (sungIn.get(best.place) ?? 0) + sung.length)
    for (const { note, verse, syllable } of sung) {
      const verses = on.get(note) ?? []
      on.set(note, verses)
      while (verses.length < verse) verses.push(null)
      verses[verse] = syllable
    }
  }
  const [singer] = [...sungIn].toSorted(([, a], [, b]) => b - a)
  return { on, place: singer?.[0], missed }
}
