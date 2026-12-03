import { MOMENT_SPAN_MS, withMoment, type HistoryStore, type PieceMusic } from '@/entities/piece'
import type { Tick } from '@/shared/lib/music'
import { readDraft, type Draft, type DraftNote } from './draft'

/** What a save changed: notes written and taken out, and the bars they are in (from 0). */
export interface DraftChanges {
  readonly added: number
  readonly removed: number
  readonly bars: readonly number[]
}

/** Each bar's first tick, in the draft's order. */
function barStarts(draft: Draft): Tick[] {
  const starts: Tick[] = []
  let at = 0
  for (const section of draft.sections)
    for (const line of section.lines)
      for (const bar of line) {
        starts.push(at)
        at += bar.ticks
      }
  return starts
}

/** The bar a tick is in. */
const barOf = (starts: readonly Tick[], tick: Tick): number => {
  let bar = 0
  while (bar + 1 < starts.length && (starts[bar + 1] ?? Infinity) <= tick) bar += 1
  return bar
}

/** Each note of the draft as one word: where it is, which, and how long, on its staff or hand. */
function noteWords(draft: Draft): Map<string, Tick> {
  const words = new Map<string, Tick>()
  const add = (place: string, notes: readonly DraftNote[]) => {
    for (const note of notes) {
      const word = `${place} ${note.startTick} ${note.midi} ${note.durationTicks}`
      let same = 1
      while (words.has(`${word} ${same}`)) same += 1
      words.set(`${word} ${same}`, note.startTick)
    }
  }
  draft.staves.forEach((staff, place) => add(`s${place}`, staff.notes))
  add('rh', draft.hands.rh)
  add('lh', draft.hands.lh)
  return words
}

/** Each bar's chords as one word, by bar. */
const chordWords = (draft: Draft): string[] =>
  draft.sections.flatMap((section) =>
    section.lines.flatMap((line) => line.map((bar) => JSON.stringify(bar.chords))),
  )

/**
 * What changed between two drafts (Flat's Document History, "+4 notes"): the notes written and taken
 * out, and the bars where a note or a chord changed.
 */
export function draftChanges(before: Draft, after: Draft): DraftChanges {
  const was = noteWords(before)
  const now = noteWords(after)
  const starts = barStarts(after)
  const bars = new Set<number>()
  let added = 0
  let removed = 0
  for (const [word, tick] of now)
    if (!was.has(word)) {
      added += 1
      bars.add(barOf(starts, tick))
    }
  for (const [word, tick] of was)
    if (!now.has(word)) {
      removed += 1
      bars.add(barOf(starts, tick))
    }
  const chordsWere = chordWords(before)
  chordWords(after).forEach((chords, bar) => {
    if (chords !== chordsWere[bar]) bars.add(bar)
  })
  return { added, removed, bars: [...bars].sort((a, b) => a - b) }
}

/**
 * A save written into a song's history (the boards' HISTVIEW): its first save keeps the music it
 * was opened on as the moment it was made from; a save within a sitting joins the newest moment, its
 * changes counted from the moment before.
 */
export function recordMoment(
  history: HistoryStore,
  key: string,
  opened: PieceMusic,
  music: PieceMusic,
  at: number,
): void {
  history.setState((state) => {
    const made = state.moments[key] ?? [
      { at, music: opened, added: 0, removed: 0, bars: [], created: true as const },
    ]
    const [newest, before] = made
    // Joining the newest, its changes are counted from the moment before it.
    const joins =
      newest !== undefined &&
      !newest.created &&
      newest.restored === undefined &&
      at - newest.at < MOMENT_SPAN_MS
    const base = (joins ? before : newest)?.music ?? opened
    const changes = draftChanges(readDraft(base), readDraft(music))
    const none = changes.added === 0 && changes.removed === 0 && changes.bars.length === 0
    if (none && !joins) return { moments: { ...state.moments, [key]: made } }
    return {
      moments: { ...state.moments, [key]: withMoment(made, { at, music, ...changes }) },
    }
  })
}
