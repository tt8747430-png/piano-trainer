import type { Syllable } from '@/shared/lib/music'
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

const endsPhrase = (text: string): boolean => /[.!?…”»"]\s*$/u.test(text)

function verseText(
  bars: readonly { bar: PerformanceBar; end: number }[],
  notes: Performance['notes'],
  verse: number,
): string {
  const paragraphs: string[] = ['']
  let section: number | undefined
  let pending = false
  for (const { bar, end } of bars) {
    if (section !== undefined && bar.section !== section) pending = true
    section = bar.section
    const sung = new Map<number, Syllable>()
    for (const n of notes) {
      const syllable = n.lyrics?.[verse]
      if (syllable && n.startTick >= bar.startTick && n.startTick < end && !sung.has(n.startTick))
        sung.set(n.startTick, syllable)
    }
    for (const [, syllable] of [...sung.entries()].sort(([a], [b]) => a - b)) {
      const last = paragraphs.at(-1) ?? ''
      const inWord = last !== '' && !last.endsWith(' ')
      if (pending && !inWord && endsPhrase(last) && startsPhrase(syllable.text)) {
        paragraphs.push('')
        pending = false
      }
      paragraphs[paragraphs.length - 1] =
        `${paragraphs.at(-1) ?? ''}${syllable.text}${syllable.hyphen ? '' : ' '}`
    }
  }
  return paragraphs
    .map((paragraph) => paragraph.replaceAll('‿', ' ').trim())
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
