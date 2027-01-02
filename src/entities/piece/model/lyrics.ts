import {
  barsOfChart,
  type Chart,
  type ChartBar,
  type PlacedNote,
  type StaffNote,
} from '@piano/music/arrangement'
import { voiceOf, type NoteLyrics, type OtherVoice, type Syllable } from '@piano/music'
import { ContentError } from './content-error'
import type { ChartPiece } from './types'

export type Verse = readonly (Syllable | null)[]

const TOKEN = /^(.*?)(-?)(_*)$/
const BETWEEN = /[ \t\n\r]+/
const INSIDE = /[ \t\n\r]/g
const NO_BREAK = '\u00a0'
const JOINER = '\u2060'

const CHORUS = '*'

const syllableText = (text: string): string => {
  const kept = text.replace(INSIDE, NO_BREAK)
  if (kept === '') return NO_BREAK
  const opened = kept.startsWith(CHORUS) ? `${JOINER}${kept}` : kept
  return kept === '~' || /[-_*]$/.test(kept) ? `${opened}${JOINER}` : opened
}

const writtenText = (word: string): string =>
  word === NO_BREAK ? '' : word.replace(/^\u2060(?=\*)|\u2060$/g, '')

export function readLyrics(text: string): Verse {
  let inChorus = false
  return text
    .split(BETWEEN)
    .filter(Boolean)
    .flatMap((token): Verse => {
      if (token === '~') return [null]
      const opens = token.startsWith(CHORUS)
      const bare = opens ? token.slice(1) : token
      const chorus = inChorus || opens
      const closes = chorus && bare.endsWith(CHORUS)
      inChorus = chorus && !closes
      const [, word = '', hyphen, held = ''] = TOKEN.exec(closes ? bare.slice(0, -1) : bare) ?? []
      return [
        {
          text: writtenText(word),
          hyphen: hyphen === '-',
          held: held.length,
          ...(chorus ? { chorus } : {}),
        },
        ...Array.from(held, () => null),
      ]
    })
}

export function writeLyrics(verse: Verse): string {
  const tokens: string[] = []
  const sings = verse.filter((sung) => sung !== null)
  let nth = 0
  for (let i = 0; i < verse.length; i++) {
    const sung = verse[i]
    if (!sung) {
      tokens.push('~')
      continue
    }
    let held = 0
    while (held < sung.held && i + 1 + held < verse.length && verse[i + 1 + held] === null) held++
    const opens = sung.chorus && !sings[nth - 1]?.chorus ? CHORUS : ''
    const closes = sung.chorus && !sings[nth + 1]?.chorus ? CHORUS : ''
    nth++
    tokens.push(
      `${opens}${syllableText(sung.text)}${sung.hyphen ? '-' : ''}${'_'.repeat(held)}${closes}`,
    )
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

interface Placed {
  readonly startTick: number
  readonly midi: number
  readonly voice?: OtherVoice
}

function singingNotes<N extends Placed>(notes: readonly N[]): N[] {
  const sings = new Map<number, N>()
  for (const n of notes) {
    const held = sings.get(n.startTick)
    const lower = held !== undefined && voiceOf(n) < voiceOf(held)
    if (!held || lower || (voiceOf(n) === voiceOf(held) && n.midi > held.midi))
      sings.set(n.startTick, n)
  }
  return [...sings.values()].sort((a, b) => a.startTick - b.startTick)
}

export const lineNotes = <N extends Placed>(notes: readonly N[], voice?: OtherVoice): N[] =>
  singingNotes(voice === undefined ? notes : notes.filter((n) => n.voice === voice))

export const versesTogether = (lyrics: NoteLyrics = [], others: NoteLyrics = []): NoteLyrics =>
  Array.from(
    { length: Math.max(lyrics.length, others.length) },
    (_, verse) => lyrics[verse] ?? others[verse] ?? null,
  )

export function sungLine<N extends Placed & { readonly lyrics?: NoteLyrics }>(
  notes: readonly N[],
  voice?: OtherVoice,
): N[] {
  const place = (n: N) => `${n.startTick} ${voiceOf(n)}`
  const words = new Map<string, NoteLyrics>()
  for (const n of notes) words.set(place(n), versesTogether(words.get(place(n)), n.lyrics))
  return lineNotes(notes, voice).map((n) => {
    const lyrics = versesTogether(n.lyrics, words.get(place(n)))
    return lyrics.some(Boolean) ? { ...n, lyrics } : n
  })
}

type SungHand = 'rh' | 'lh'

const handTune = (chart: Chart, hand: SungHand, voice?: OtherVoice): PlacedNote[][] =>
  barsOfChart(chart).map((bar) => lineNotes(bar.hands?.[hand] ?? [], voice))

export const handLength = (chart: Chart, hand: SungHand, voice?: OtherVoice): number =>
  handTune(chart, hand, voice).reduce((sum, bar) => sum + bar.length, 0)

export const withStaffLyrics = (
  notes: readonly StaffNote[],
  verses: readonly Verse[],
  voice?: OtherVoice,
): StaffNote[] => {
  const places = new Map(lineNotes(notes, voice).map((n, i) => [n, i]))
  return notes.map((n) => {
    const place = places.get(n)
    const lyrics = place === undefined ? undefined : sungAt(verses, place)
    return lyrics ? { ...n, lyrics } : n
  })
}

export function withHandLyrics(
  chart: Chart,
  verses: readonly Verse[],
  hand: SungHand,
  voice?: OtherVoice,
): Chart {
  let index = 0
  const sung = (bar: ChartBar): ChartBar => {
    const played = bar.hands?.[hand]
    if (!played) return bar
    const places = new Map(lineNotes(played, voice).map((n, i) => [n, index + i]))
    index += places.size
    const notes = played.map((n) => {
      const place = places.get(n)
      const lyrics = place === undefined ? undefined : sungAt(verses, place)
      return lyrics ? { ...n, lyrics } : n
    })
    return { ...bar, hands: { ...bar.hands, [hand]: notes } }
  }
  return {
    ...chart,
    sections: chart.sections.map((section) => ({
      ...section,
      systems: section.systems.map((system) => system.map(sung)),
    })),
  }
}

export function parseVerses(piece: ChartPiece, texts: readonly string[], tune: number): Verse[] {
  return texts.map((text, v) => {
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
