import type { Chart, ChartBar, HandNote, StaffNote } from '@/shared/lib/arrangement'
import type { NoteLyrics, Syllable } from '@/shared/lib/music'
import { ContentError } from './content-error'
import type { ChartPiece } from './types'

export type Verse = readonly (Syllable | null)[]

const TOKEN = /^(.*?)(-?)(_*)$/

export function readLyrics(text: string): Verse {
  return text
    .split(/\s+/)
    .filter(Boolean)
    .flatMap((token): Verse => {
      if (token === '~') return [null]
      const [, word = '', hyphen, held = ''] = TOKEN.exec(token) ?? []
      return [
        { text: word, hyphen: hyphen === '-', held: held.length },
        ...Array.from(held, () => null),
      ]
    })
}

export function writeLyrics(verse: Verse): string {
  const tokens: string[] = []
  for (let i = 0; i < verse.length; i++) {
    const sung = verse[i]
    if (!sung) {
      tokens.push('~')
      continue
    }
    let held = 0
    while (held < sung.held && i + 1 + held < verse.length && verse[i + 1 + held] === null) held++
    tokens.push(`${sung.text}${sung.hyphen ? '-' : ''}${'_'.repeat(held)}`)
    i += held
  }
  while (tokens.at(-1) === '~') tokens.pop()
  return tokens.join(' ')
}

function toItsWords(verse: Verse): Verse {
  const last = verse.findLastIndex((sung) => sung !== null)
  return last < 0 ? [] : verse.slice(0, last + 1 + (verse[last]?.held ?? 0))
}

function sungAt(verses: readonly Verse[], index: number): NoteLyrics | undefined {
  const sung = verses.map((verse) => verse[index] ?? null)
  while (sung.length > 0 && sung.at(-1) === null) sung.pop()
  return sung.length > 0 ? sung : undefined
}

export function gatherLyrics(tune: readonly { readonly lyrics?: NoteLyrics }[]): Verse[] {
  const count = Math.max(0, ...tune.map((n) => n.lyrics?.length ?? 0))
  return Array.from({ length: count }, (_, verse) =>
    toItsWords(tune.map((n) => n.lyrics?.[verse] ?? null)),
  )
}

export function singingNotes<
  N extends { readonly startTick: number; readonly midi: number; readonly lyrics?: NoteLyrics },
>(notes: readonly N[]): N[] {
  const sings = new Map<number, N>()
  for (const n of notes) {
    const held = sings.get(n.startTick)
    if (!held || (n.lyrics && !held.lyrics) || (n.midi > held.midi && !held.lyrics))
      sings.set(n.startTick, n)
  }
  return [...sings.values()].sort((a, b) => a.startTick - b.startTick)
}

const barsOf = (chart: Chart): ChartBar[] =>
  chart.sections.flatMap((section) => section.lines.flat())

const handTune = (chart: Chart): HandNote[][] =>
  barsOf(chart).map((bar) => singingNotes(bar.hands?.rh ?? []))

export const tuneLength = (chart: Chart, staff: readonly StaffNote[] | undefined): number =>
  staff ? staff.length : handTune(chart).reduce((sum, bar) => sum + bar.length, 0)

export const withStaffLyrics = (
  notes: readonly StaffNote[],
  verses: readonly Verse[],
): StaffNote[] =>
  notes.map((n, i) => {
    const lyrics = sungAt(verses, i)
    return lyrics ? { ...n, lyrics } : n
  })

export function withHandLyrics(chart: Chart, verses: readonly Verse[]): Chart {
  let index = 0
  const sung = (bar: ChartBar): ChartBar => {
    const rh = bar.hands?.rh
    if (!rh) return bar
    const places = new Map(singingNotes(rh).map((n, i) => [n, index + i]))
    index += places.size
    const notes = rh.map((n) => {
      const place = places.get(n)
      const lyrics = place === undefined ? undefined : sungAt(verses, place)
      return lyrics ? { ...n, lyrics } : n
    })
    return { ...bar, hands: { ...bar.hands, rh: notes } }
  }
  return {
    ...chart,
    sections: chart.sections.map((section) => ({
      ...section,
      lines: section.lines.map((line) => line.map(sung)),
    })),
  }
}

export function parseLyrics(piece: ChartPiece, tune: number): Verse[] | undefined {
  if (piece.lyrics === undefined) return undefined
  return piece.lyrics.map((text, v) => {
    const verse = readLyrics(text)
    if (verse.length > tune) {
      throw new ContentError(
        piece.id,
        { verse: v + 1 },
        `the verse sings ${verse.length} notes of a tune of ${tune}`,
      )
    }
    return verse
  })
}
