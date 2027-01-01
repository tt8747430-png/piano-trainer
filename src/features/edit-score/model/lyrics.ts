import type { PlacedNote } from '@piano/music/arrangement'
import {
  gatherLyrics,
  lineNotes,
  readLyrics,
  sungLine,
  writeLyrics,
  isHandLayer,
  lyricsLayer,
  singleStaffOf,
  type Draft,
  type Layer,
  type NoteLayer,
} from '@/entities/piece'
import {
  ELISION,
  voiceOf,
  type NoteLyrics,
  type NoteVoice,
  type OtherVoice,
  type Syllable,
  type Tick,
} from '@piano/music'
import { isAt, notesOf, startNear, withNotes, type Where } from './notes'

export interface WordLine {
  readonly layer: NoteLayer
  readonly voice?: OtherVoice
}

const tuneLine = (draft: Pick<Draft, 'lyricsOn'>): WordLine => ({
  layer: lyricsLayer(draft),
})

export const caretLine = (
  draft: Pick<Draft, 'lyricsOn'>,
  layer: Layer,
  voice: NoteVoice,
): WordLine => (layer === 'chords' ? tuneLine(draft) : voice === 1 ? { layer } : { layer, voice })

export const singsHere = (draft: Draft, layer: Layer): boolean =>
  layer !== 'chords' &&
  (isHandLayer(layer) ? !draft.leadSheet : singleStaffOf(draft, layer) !== undefined)

const sungOf = (draft: Draft, line: WordLine): PlacedNote[] =>
  sungLine(notesOf(draft, line.layer), line.voice)

export function sungFrom(draft: Draft, tick: Tick, line: WordLine = tuneLine(draft)): Tick | null {
  const sung = sungOf(draft, line)
  const from = sung.find((n) => n.startTick >= tick) ?? sung.at(-1)
  return from?.startTick ?? null
}

export const verseCount = (draft: Draft, line: WordLine = tuneLine(draft)): number =>
  gatherLyrics(sungOf(draft, line)).length

export const sungAt = (
  draft: Draft,
  tick: Tick,
  line: WordLine = tuneLine(draft),
): PlacedNote | null => sungOf(draft, line).find((n) => n.startTick === tick) ?? null

export const sungNear = (
  draft: Draft,
  tick: Tick,
  direction: -1 | 1,
  line: WordLine = tuneLine(draft),
): Tick | null => startNear(sungOf(draft, line), tick, direction)

function heldOver(sung: readonly PlacedNote[], from: number, verse: number, most: number): number {
  let held = 0
  while (
    held < most &&
    from + 1 + held < sung.length &&
    (sung[from + 1 + held]?.lyrics?.[verse] ?? null) === null
  )
    held++
  return held
}

export function syllableAt(
  draft: Draft,
  tick: Tick,
  verse: number,
  line: WordLine = tuneLine(draft),
): string {
  const sung = sungOf(draft, line)
  const index = sung.findIndex((n) => n.startTick === tick)
  const syllable = sung[index]?.lyrics?.[verse]
  if (!syllable) return ''
  const held = heldOver(sung, index, verse, syllable.held)
  return `${syllable.text}${syllable.hyphen ? '-' : ''}${'_'.repeat(held)}`
}

export function withVerse(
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

function singing(n: PlacedNote, lyrics: NoteLyrics | undefined): PlacedNote {
  const { lyrics: _was, ...silent } = n
  return lyrics ? { ...silent, lyrics } : silent
}

export function withLyrics(
  draft: Draft,
  line: WordLine,
  lyricsAt: ReadonlyMap<number, NoteLyrics | undefined>,
): Draft {
  const notes = notesOf(draft, line.layer)
  const leads = lineNotes(notes, line.voice)
  const changed = new Map<PlacedNote, PlacedNote>()
  lyricsAt.forEach((lyrics, index) => {
    const lead = leads[index]
    if (!lead) return
    for (const n of notes)
      if (n !== lead && n.lyrics && n.startTick === lead.startTick && voiceOf(n) === voiceOf(lead))
        changed.set(n, singing(n, undefined))
    changed.set(lead, singing(lead, lyrics))
  })
  return changed.size === 0
    ? draft
    : withNotes(
        draft,
        line.layer,
        notes.map((n) => changed.get(n) ?? n),
      )
}

const elided = (text: string): string =>
  text
    .replace(/(?<=[^\s~*])~(?=[^\s~*])/g, ELISION)
    .replace(/(?<=^|[\s*])‿+|‿+(?=-?_*\*?(?:\s|$))/g, '')

const inChorus = (syllable: Syllable): Syllable => ({ ...syllable, chorus: true })

const inVerse = ({ chorus: _chorus, ...syllable }: Syllable): Syllable => syllable

export const isChorus = (lyrics: NoteLyrics | undefined, verse?: number): boolean => {
  const sung = (lyrics ?? []).filter(
    (syllable, line) => syllable !== null && (verse === undefined || verse === line),
  )
  return sung.length > 0 && sung.every((syllable) => syllable?.chorus === true)
}

const chorusSet = (lyrics: NoteLyrics, on: boolean, verse?: number): NoteLyrics =>
  lyrics.map((syllable, line) =>
    syllable && (verse === undefined || verse === line)
      ? on
        ? inChorus(syllable)
        : inVerse(syllable)
      : syllable,
  )

const sungWhere = (draft: Draft, layer: NoteLayer, where: Where): readonly PlacedNote[] =>
  notesOf(draft, layer).filter((n) => isAt(where)(n) && n.lyrics?.some(Boolean) === true)

export function chorusTurnsOn(draft: Draft, layer: NoteLayer, where: Where): boolean | null {
  const sung = sungWhere(draft, layer, where)
  return sung.length === 0 ? null : !sung.every((n) => isChorus(n.lyrics))
}

export function chorusToggled(
  draft: Draft,
  layer: NoteLayer,
  where: Where,
  turnsOn = chorusTurnsOn(draft, layer, where),
): Draft {
  const sung = new Set(sungWhere(draft, layer, where))
  if (sung.size === 0 || turnsOn === null) return draft
  return withNotes(
    draft,
    layer,
    notesOf(draft, layer).map((n) =>
      n.lyrics && sung.has(n) ? { ...n, lyrics: chorusSet(n.lyrics, turnsOn) } : n,
    ),
  )
}

export function chorusAt(draft: Draft, tick: Tick, verse: number, line: WordLine): Draft {
  const sung = sungOf(draft, line)
  const index = sung.findIndex((n) => n.startTick === tick)
  const lyrics = sung[index]?.lyrics
  if (!lyrics?.[verse]) return draft
  return withLyrics(
    draft,
    line,
    new Map([[index, chorusSet(lyrics, !isChorus(lyrics, verse), verse)]]),
  )
}

function heldTo(
  sung: readonly PlacedNote[],
  verse: number,
  index: number,
  notes: number,
): Map<number, NoteLyrics | undefined> {
  const from = sung.slice(0, index).findLastIndex((n) => (n.lyrics?.[verse] ?? null) !== null)
  const syllable = sung[from]?.lyrics?.[verse]
  if (!syllable) return new Map()
  const last = Math.min(index + notes, sung.length) - 1
  return new Map(
    sung
      .slice(from, last + 1)
      .map((n, i) => [
        from + i,
        withVerse(n.lyrics, verse, i === 0 ? { ...syllable, held: last - from } : null),
      ]),
  )
}

export function setSyllable(
  draft: Draft,
  tick: Tick,
  verse: number,
  text: string,
  line: WordLine = tuneLine(draft),
): Draft {
  const sung = sungOf(draft, line)
  const index = sung.findIndex((n) => n.startTick === tick)
  if (index < 0) return draft
  if (/^_+$/.test(text.trim()))
    return withLyrics(draft, line, heldTo(sung, verse, index, text.trim().length))
  const [typed = null, ...held] = readLyrics(elided(text))
  const like =
    sung[index]?.lyrics?.[verse] ??
    sung
      .slice(0, index)
      .map((n) => n.lyrics?.[verse])
      .findLast((before) => before != null)
  const syllable = typed && like?.chorus ? inChorus(typed) : typed
  return withLyrics(
    draft,
    line,
    new Map(
      sung
        .slice(index, index + 1 + held.length)
        .map((n, i) => [index + i, withVerse(n.lyrics, verse, i === 0 ? syllable : null)]),
    ),
  )
}

export function movedSyllable(
  draft: Draft,
  verse: number,
  from: Tick,
  to: Tick,
  line: WordLine = tuneLine(draft),
): Draft | null {
  if (from === to) return null
  const sung = sungOf(draft, line)
  const source = sung.findIndex((n) => n.startTick === from)
  const target = sung.findIndex((n) => n.startTick === to)
  const syllable = sung[source]?.lyrics?.[verse]
  if (target < 0 || !syllable) return null
  return withLyrics(
    draft,
    line,
    new Map([
      [source, withVerse(sung[source]?.lyrics, verse, null)],
      [target, withVerse(sung[target]?.lyrics, verse, syllable)],
    ]),
  )
}

const verseStart = (sung: readonly PlacedNote[], verse: number): number =>
  Math.max(
    0,
    sung.findIndex((n) => (n.lyrics?.[verse] ?? null) !== null),
  )

export function verseText(draft: Draft, verse: number, line: WordLine = tuneLine(draft)): string {
  const sung = sungOf(draft, line)
  return writeLyrics(sung.slice(verseStart(sung, verse)).map((n) => n.lyrics?.[verse] ?? null))
}

export function setVerseText(
  draft: Draft,
  verse: number,
  text: string,
  line: WordLine = tuneLine(draft),
): Draft {
  const sung = sungOf(draft, line)
  const from = verseStart(sung, verse)
  const words = readLyrics(elided(text))
  return withLyrics(
    draft,
    line,
    new Map(
      sung.map((n, i) => [
        i,
        withVerse(n.lyrics, verse, i < from ? null : (words[i - from] ?? null)),
      ]),
    ),
  )
}
