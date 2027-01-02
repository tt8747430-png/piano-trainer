import { ELISION, type Syllable } from '@piano/music'
import type { Performance, PerformanceBar } from './types'

interface Pass {
  readonly start: number
  readonly end: number
}

interface SungBar {
  readonly bar: PerformanceBar
  readonly passes: Pass[]
}

function sungBars(bars: readonly PerformanceBar[]): readonly SungBar[] {
  const written = new Map<number, SungBar>()
  return bars.flatMap((bar, i) => {
    const pass = { start: bar.startTick, end: bars[i + 1]?.startTick ?? Infinity }
    const before = bar.written === undefined ? undefined : written.get(bar.written)
    if (before) {
      before.passes.push(pass)
      return []
    }
    const sung = { bar, passes: [pass] }
    if (bar.written !== undefined) written.set(bar.written, sung)
    return [sung]
  })
}

const startsPhrase = (text: string): boolean => /^[\p{Lu}„“«"(]/u.test(text)

const pauses = (text: string): boolean => /[,;:.!?…][”»"’']?\s*$/u.test(text)

const endsPhrase = (text: string): boolean => /[.!?…”»"]\s*$/u.test(text)

function verseText(bars: readonly SungBar[], notes: Performance['notes'], verse: number): string {
  const paragraphs: string[] = ['']
  let section: number | undefined
  let pending = false
  let edge = 0
  let broken = 0
  bars.forEach(({ bar, passes }, at) => {
    const opens = at > 0 && bars[at - 1]?.bar.system !== bar.system
    if (opens) edge += 1
    const next = bars[at + 1]?.bar
    const closes = next !== undefined && next.system !== bar.system
    if (section !== undefined && bar.section !== section) pending = true
    section = bar.section
    const sung = new Map<number, Syllable>()
    for (const { start, end } of passes)
      for (const n of notes) {
        const syllable = n.lyrics?.[verse]
        const offset = n.startTick - start
        if (syllable && offset >= 0 && n.startTick < end && !sung.has(offset))
          sung.set(offset, syllable)
      }
    const words = [...sung.entries()].sort(([a], [b]) => a - b).map(([, syllable]) => syllable)
    for (const [index, syllable] of words.entries()) {
      const last = paragraphs.at(-1) ?? ''
      const inWord = last !== '' && !/\s$/u.test(last)
      if (pending && !inWord && endsPhrase(last) && startsPhrase(syllable.text)) {
        paragraphs.push('')
        pending = false
        broken = edge
      } else if (last !== '' && !inWord && startsPhrase(syllable.text)) {
        const starts = pauses(last) || (index === 0 && !pauses(syllable.text))
        const near = opens && starts && broken < edge ? edge : closes && pauses(last) ? edge + 1 : 0
        if (near > broken) {
          paragraphs[paragraphs.length - 1] = `${last.trimEnd()}\n`
          broken = near
        }
      }
      paragraphs[paragraphs.length - 1] =
        `${paragraphs.at(-1) ?? ''}${syllable.text}${syllable.hyphen ? '' : ' '}`
    }
  })
  return paragraphs
    .map((paragraph) => paragraph.replaceAll(ELISION, ' ').trim())
    .filter((paragraph) => paragraph !== '')
    .join('\n\n')
}

const SINGERS = { staff: 0, rh: 1, lh: 2 } as const

const singer = (n: Performance['notes'][number]): number =>
  SINGERS[n.hand] * 1000 + (n.hand === 'staff' ? (n.staff ?? 0) : 0)

export function lyricsText({ bars, notes: every }: Pick<Performance, 'bars' | 'notes'>): string {
  const sung = every.filter((n) => n.lyrics !== undefined)
  const tune = Math.min(...sung.map(singer))
  const notes = sung.filter((n) => singer(n) === tune)
  const verses = Math.max(0, ...notes.map((n) => n.lyrics?.length ?? 0))
  const written = sungBars(bars)
  return Array.from({ length: verses }, (_, verse) => verseText(written, notes, verse))
    .filter((text) => text !== '')
    .join('\n\n')
}
