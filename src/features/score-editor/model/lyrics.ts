import { gatherLyrics, readLyrics, writeLyrics } from '@/entities/piece'
import type { NoteLyrics, Tick } from '@/shared/lib/music'
import {
  isHandLayer,
  lyricsLayer,
  singleStaffOf,
  tuneNotes,
  type Draft,
  type DraftNote,
  type Layer,
} from './draft'
import { notesOf, startNear, withNotes } from './notes'

export const singsHere = (draft: Draft, layer: Layer): boolean =>
  layer === lyricsLayer(draft) &&
  (isHandLayer(layer) ? !draft.leadSheet : singleStaffOf(draft, layer) !== undefined)

export function sungFrom(draft: Draft, tick: Tick): Tick | null {
  const tune = tuneNotes(draft)
  const from = tune.find((n) => n.startTick >= tick) ?? tune.at(-1)
  return from?.startTick ?? null
}

export const verseCount = (draft: Draft): number => gatherLyrics(tuneNotes(draft)).length

export const sungAt = (draft: Draft, tick: Tick): DraftNote | null =>
  tuneNotes(draft).find((n) => n.startTick === tick) ?? null

export const sungNear = (draft: Draft, tick: Tick, direction: -1 | 1): Tick | null =>
  startNear(tuneNotes(draft), tick, direction)

function heldOver(tune: readonly DraftNote[], from: number, verse: number, most: number): number {
  let held = 0
  while (
    held < most &&
    from + 1 + held < tune.length &&
    (tune[from + 1 + held]?.lyrics?.[verse] ?? null) === null
  )
    held++
  return held
}

export function syllableAt(draft: Draft, tick: Tick, verse: number): string {
  const tune = tuneNotes(draft)
  const index = tune.findIndex((n) => n.startTick === tick)
  const sung = tune[index]?.lyrics?.[verse]
  if (!sung) return ''
  const held = heldOver(tune, index, verse, sung.held)
  return `${sung.text}${sung.hyphen ? '-' : ''}${'_'.repeat(held)}`
}

function withVerse(
  lyrics: NoteLyrics | undefined,
  verse: number,
  sung: NoteLyrics[number],
): NoteLyrics | undefined {
  const next = Array.from({ length: Math.max(lyrics?.length ?? 0, verse + 1) }, (_, v) =>
    v === verse ? sung : (lyrics?.[v] ?? null),
  )
  while (next.length > 0 && next.at(-1) === null) next.pop()
  return next.length > 0 ? next : undefined
}

function singing(n: DraftNote, lyrics: NoteLyrics | undefined): DraftNote {
  const { lyrics: _was, ...silent } = n
  return lyrics ? { ...silent, lyrics } : silent
}

export function setSyllable(draft: Draft, tick: Tick, verse: number, text: string): Draft {
  const layer = lyricsLayer(draft)
  const tune = tuneNotes(draft)
  const index = tune.findIndex((n) => n.startTick === tick)
  if (index < 0) return draft
  const [sung = null, ...held] = readLyrics(text)
  const changed = new Map<DraftNote, DraftNote>()
  tune.slice(index, index + 1 + held.length).forEach((n, i) => {
    changed.set(n, singing(n, withVerse(n.lyrics, verse, i === 0 ? sung : null)))
  })
  return withNotes(
    draft,
    layer,
    notesOf(draft, layer).map((n) => changed.get(n) ?? n),
  )
}

export function movedSyllable(draft: Draft, verse: number, from: Tick, to: Tick): Draft | null {
  if (from === to) return null
  const tune = tuneNotes(draft)
  const source = tune.find((n) => n.startTick === from)
  const target = tune.find((n) => n.startTick === to)
  const sung = source?.lyrics?.[verse]
  if (!source || !target || !sung) return null
  const changed = new Map<DraftNote, DraftNote>([
    [source, singing(source, withVerse(source.lyrics, verse, null))],
    [target, singing(target, withVerse(target.lyrics, verse, sung))],
  ])
  const layer = lyricsLayer(draft)
  return withNotes(
    draft,
    layer,
    notesOf(draft, layer).map((n) => changed.get(n) ?? n),
  )
}

export const verseStart = (draft: Draft, verse: number): number =>
  Math.max(
    0,
    tuneNotes(draft).findIndex((n) => (n.lyrics?.[verse] ?? null) !== null),
  )

export const verseText = (draft: Draft, verse: number): string =>
  writeLyrics(
    tuneNotes(draft)
      .slice(verseStart(draft, verse))
      .map((n) => n.lyrics?.[verse] ?? null),
  )

export function setVerseText(draft: Draft, verse: number, text: string): Draft {
  const layer = lyricsLayer(draft)
  const tune = tuneNotes(draft)
  const from = verseStart(draft, verse)
  const sung = readLyrics(text)
  const changed = new Map(
    tune.map(
      (n, i) =>
        [
          n,
          singing(n, withVerse(n.lyrics, verse, i < from ? null : (sung[i - from] ?? null))),
        ] as const,
    ),
  )
  return withNotes(
    draft,
    layer,
    notesOf(draft, layer).map((n) => changed.get(n) ?? n),
  )
}
