import type { PlacedNote } from '@piano/music/arrangement'
import { sungLine, type Draft, type NoteLayer } from '@/entities/piece'
import {
  NOTE_VOICES,
  voiceOf,
  type NoteLyrics,
  type NoteVoice,
  type Span,
  type Syllable,
  type Tick,
  isCurve,
} from '@piano/music'
import type { StaffClip } from './clip'
import { caretLine, withLyrics, withVerse } from './lyrics'
import { notesOf } from './notes'
import { spansOn } from './spans'

const sings = (n: PlacedNote): boolean => n.lyrics?.some(Boolean) === true

export const hasLyrics = ({ notes }: StaffClip): boolean => notes.some(sings)

const joinedTo =
  (spans: readonly Span[]) =>
  (n: PlacedNote): boolean =>
    spans.some(
      (span) =>
        isCurve(span) &&
        voiceOf(span) === voiceOf(n) &&
        span.from < n.startTick &&
        n.startTick <= span.to,
    )

const longestHeld = (lyrics: NoteLyrics | undefined): number =>
  Math.max(0, ...(lyrics ?? []).map((syllable) => syllable?.held ?? 0))

function copiedLine({ notes, spans = [] }: StaffClip, singer: NoteVoice): PlacedNote[] {
  const singers = NOTE_VOICES.filter((voice) => notes.some((n) => voiceOf(n) === voice && sings(n)))
  const voice = singers.includes(singer) ? singer : singers[0]
  const isJoined = joinedTo(spans)
  let held = 0
  return sungLine(notes.filter((n) => voiceOf(n) === voice)).map((n) => {
    const isHeld = held > 0 || isJoined(n)
    const shared =
      sings(n) || isHeld
        ? undefined
        : notes.find((other) => other.startTick === n.startTick && sings(other))
    const sung = shared?.lyrics ? { ...n, lyrics: shared.lyrics } : n
    held = sings(sung) ? longestHeld(sung.lyrics) : Math.max(0, held - 1)
    return sung
  })
}

interface CopiedSyllable {
  readonly syllable: Syllable
  readonly from: Tick
  readonly heldTo: Tick
}

function syllablesOf(line: readonly PlacedNote[], verse: number): CopiedSyllable[] {
  return line.flatMap((n, i) => {
    const syllable = n.lyrics?.[verse]
    if (!syllable) return []
    const later = line.slice(i + 1)
    const next = later.findIndex((each) => each.lyrics?.[verse])
    const last = later.slice(0, next < 0 ? syllable.held : next).at(-1)
    return [
      {
        syllable,
        from: n.startTick,
        heldTo: last ? last.startTick + last.durationTicks : n.startTick,
      },
    ]
  })
}

function placedVerse(
  syllables: readonly CopiedSyllable[],
  line: readonly PlacedNote[],
  at: Tick,
  isJoined: (n: PlacedNote) => boolean,
): Map<PlacedNote, Syllable | null> {
  const placed = new Map<PlacedNote, Syllable | null>()
  let notes = line.filter((n) => n.startTick >= at + (syllables[0]?.from ?? 0))
  for (const { syllable, from, heldTo } of syllables) {
    const first = notes.findIndex((n) => !isJoined(n))
    const lead = notes[first]
    if (!lead) break
    const later = notes.slice(first + 1)
    const isHeld = (n: PlacedNote) =>
      isJoined(n) || (lead.startTick === at + from && n.startTick < at + heldTo)
    const next = later.findIndex((n) => !isHeld(n))
    const held = next < 0 ? later : later.slice(0, next)
    const free = held.findIndex((n) => !isJoined(n))
    placed.set(lead, {
      ...syllable,
      held: syllable.held > 0 || free < 0 ? held.length : free,
    })
    for (const n of held) placed.set(n, null)
    notes = later.slice(held.length)
  }
  return placed
}

export function pasteLyrics(
  draft: Draft,
  layer: NoteLayer,
  at: Tick,
  clip: StaffClip,
  { from, to }: { readonly from: NoteVoice; readonly to: NoteVoice },
): { readonly draft: Draft; readonly end: Tick } {
  const copied = copiedLine(clip, from)
  const hasOwn = notesOf(draft, layer).some((n) => voiceOf(n) === to && n.startTick >= at)
  const line = caretLine(draft, layer, hasOwn ? to : 1)
  const leads = sungLine(notesOf(draft, layer), line.voice)
  const singing = hasOwn ? leads.filter((n) => voiceOf(n) === to) : leads
  const isJoined = joinedTo(spansOn(draft, layer))
  const verses = Math.max(0, ...copied.map((n) => n.lyrics?.length ?? 0))
  const lyricsAt = new Map<number, NoteLyrics | undefined>()
  for (let verse = 0; verse < verses; verse += 1)
    for (const [n, syllable] of placedVerse(syllablesOf(copied, verse), singing, at, isJoined)) {
      const index = leads.indexOf(n)
      const before = lyricsAt.has(index) ? lyricsAt.get(index) : n.lyrics
      lyricsAt.set(index, withVerse(before, verse, syllable))
    }
  const last = leads[Math.max(-1, ...lyricsAt.keys())]
  return {
    draft: withLyrics(draft, line, lyricsAt),
    end: last ? last.startTick + last.durationTicks : at,
  }
}
