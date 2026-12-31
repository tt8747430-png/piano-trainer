import { ELISION, type Syllable } from '@piano/music'
import type { Performance, PerformanceBar } from './types'

const firstPasses = (bars: readonly PerformanceBar[]): { bar: PerformanceBar; end: number }[] => {
  const seen = new Set<number>()
  return bars.flatMap((bar, i) => {
    const end = bars[i + 1]?.startTick ?? Infinity
    if (bar.written !== undefined) {
      if (seen.has(bar.written)) return []
      seen.add(bar.written)
    }
    return [{ bar, end }]
  })
}

const startsPhrase = (text: string): boolean => /^[\p{Lu}„“«"(]/u.test(text)

const pauses = (text: string): boolean => /[,;:.!?…][”»"’']?\s*$/u.test(text)

const endsPhrase = (text: string): boolean => /[.!?…”»"]\s*$/u.test(text)

function verseText(
  bars: readonly { bar: PerformanceBar; end: number }[],
  notes: Performance['notes'],
  verse: number,
): string {
  const paragraphs: string[] = ['']
  let section: number | undefined
  let pending = false
  let edge = 0
  let broken = 0
  bars.forEach(({ bar, end }, at) => {
    const opens = at > 0 && bars[at - 1]?.bar.system !== bar.system
    if (opens) edge += 1
    const next = bars[at + 1]?.bar
    const closes = next !== undefined && next.system !== bar.system
    if (section !== undefined && bar.section !== section) pending = true
    section = bar.section
    const sung = new Map<number, Syllable>()
    for (const n of notes) {
      const syllable = n.lyrics?.[verse]
      if (syllable && n.startTick >= bar.startTick && n.startTick < end && !sung.has(n.startTick))
        sung.set(n.startTick, syllable)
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
  const passes = firstPasses(bars)
  return Array.from({ length: verses }, (_, verse) => verseText(passes, notes, verse))
    .filter((text) => text !== '')
    .join('\n\n')
}
