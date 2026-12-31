import type { NoteLyrics } from '@piano/music'
import type { Measure, StaffId } from './types'

export interface SungLines {
  readonly verses: readonly number[]
  readonly choruses: readonly number[]
  readonly begun: readonly number[]
}

export type StaffSungLines = Readonly<Partial<Record<StaffId, SungLines>>>

export interface SungNote {
  readonly staff: StaffId
  readonly lyrics?: NoteLyrics
  readonly before: boolean
}

const sorted = (lines: ReadonlySet<number>): number[] => [...lines].sort((a, b) => a - b)

export function sungLines(notes: Iterable<SungNote>): StaffSungLines {
  const staves = new Map<
    StaffId,
    { verses: Set<number>; choruses: Set<number>; begun: Set<number> }
  >()
  for (const { staff, lyrics, before } of notes) {
    if (!lyrics) continue
    const lines = staves.get(staff) ?? {
      verses: new Set(),
      choruses: new Set(),
      begun: new Set(),
    }
    staves.set(staff, lines)
    lyrics.forEach((syllable, line) => {
      if (!syllable) return
      if (syllable.chorus) lines.choruses.add(line)
      else {
        lines.verses.add(line)
        if (before) lines.begun.add(line)
      }
    })
  }
  return Object.fromEntries(
    [...staves].map(([staff, { verses, choruses, begun }]) => [
      staff,
      {
        verses: sorted(verses),
        choruses: sorted(choruses).filter((line) => !verses.has(line)),
        begun: sorted(begun),
      },
    ]),
  )
}

export const sungLinesOf = (
  measures: readonly Pick<Measure, 'staves'>[],
  from: number,
  staves: readonly StaffId[],
): StaffSungLines =>
  sungLines(
    measures.flatMap((measure, index) =>
      staves.flatMap((staff) =>
        (measure.staves[staff] ?? []).flatMap((voice) =>
          voice.events.flatMap((event) =>
            event.kind === 'notes' && event.lyrics
              ? [{ staff, lyrics: event.lyrics, before: index < from }]
              : [],
          ),
        ),
      ),
    ),
  )

export function verseNumber(
  lines: SungLines | undefined,
  line: number,
  translations: readonly number[],
): number | null {
  const translated = (each: number) => translations.includes(each + 1)
  if (!lines || translated(line)) return null
  const others = lines.verses.filter((each) => each !== line && !translated(each))
  if (line === 0 && others.length === 0) return null
  const unnumbered = Array.from({ length: line }, (_, each) => each).filter(
    (each) => translated(each) || lines.choruses.includes(each),
  )
  const number = line + 1 - unnumbered.length
  return number > 1 || others.length > 0 ? number : null
}
