import type { BarClefs, NoteVoice, PartPlace } from '@piano/music'
import { NOTE_VOICES } from '@piano/music'
import type { Condensed, SingleStaff, TimedMusic, TimedNote } from './types'
import { staffPlace } from './types'

interface Into {
  readonly first: number
  readonly voice: NoteVoice
}

const MOST_CONDENSED = NOTE_VOICES.length

function condensable(music: TimedMusic, group: readonly SingleStaff[]): boolean {
  const single = music.staves ?? []
  const places = group.map(staffPlace)
  if (places.length < 2 || places.length > MOST_CONDENSED) return false
  if (new Set(places).size !== places.length) return false
  if (places.some((place) => single[place] === undefined)) return false
  const shifts = new Set(places.map((place) => single[place]?.transposition ?? 0))
  if (shifts.size > 1) return false
  return !music.notes.some(
    (n) =>
      n.hand === 'staff' &&
      places.includes(n.staff ?? 0) &&
      (n.voice !== undefined || n.marks?.cue === true),
  )
}

const clefsMoved = (clefs: BarClefs, from: number, to: number): BarClefs => {
  const moved = clefs[from]
  const { [to]: _was, ...rest } = clefs
  return moved === undefined ? rest : { ...rest, [to]: moved }
}

const lyricsKey = (n: TimedNote): string =>
  JSON.stringify(n.lyrics?.map((syllable) => syllable && [syllable.text, syllable.hyphen]) ?? null)

const withoutLyrics = ({ lyrics: _gone, ...rest }: TimedNote): TimedNote => rest

const wordsPlace = (n: TimedNote): string => `${n.staff} ${n.startTick} ${lyricsKey(n)}`

function lowestVoicesSinging(
  notes: readonly TimedNote[],
  into: ReadonlyMap<number, Into>,
): ReadonlyMap<string, NoteVoice> {
  const lowest = new Map<string, NoteVoice>()
  for (const n of notes) {
    if (n.hand !== 'staff' || n.staff === undefined || !into.has(n.staff)) continue
    const place = wordsPlace(n)
    const voice = n.voice ?? 1
    if (voice > (lowest.get(place) ?? 0)) lowest.set(place, voice)
  }
  return lowest
}

function stavesRepeatingWords(notes: readonly TimedNote[], groups: Condensed): ReadonlySet<number> {
  const words = groups.map((group) => {
    const places = group.map(staffPlace)
    const [place = -1] = places
    const said = notes.flatMap((n) =>
      n.lyrics && n.hand === 'staff' && (n.staff ?? 0) === place
        ? [`${String(n.startTick)} ${lyricsKey(n)}`]
        : [],
    )
    return { place, next: Math.max(...places) + 1, said: new Set(said) }
  })
  return new Set(
    words.flatMap(({ place, said }, at) => {
      const above = words[at - 1]
      return above?.next === place &&
        said.size > 0 &&
        [...said].every((each) => above.said.has(each))
        ? [place]
        : []
    }),
  )
}

export function condensedMusic(
  music: TimedMusic,
  groups: Condensed,
): { readonly music: TimedMusic; readonly groups: Condensed } {
  const kept = groups.filter((group) => condensable(music, group))
  if (kept.length === 0) return { music, groups: [] }
  const into = new Map<number, Into>()
  const taken = new Set<number>()
  const used = kept.filter((group) => {
    const places = group.map(staffPlace)
    if (places.some((place) => taken.has(place))) return false
    for (const place of places) taken.add(place)
    const [first = 0] = places
    places.forEach((place, at) => into.set(place, { first, voice: NOTE_VOICES[at] ?? 1 }))
    return true
  })
  const single = music.staves ?? []
  const clefFrom = new Map(
    used.map((group) => {
      const places = group.map(staffPlace)
      const [first = 0] = places
      const clefs = new Set(places.map((place) => single[place]?.clef))
      return [first, clefs.size > 1 ? (places.at(-1) ?? first) : first]
    }),
  )
  const moved = music.notes.map((n) => {
    const to = n.hand === 'staff' ? into.get(n.staff ?? 0) : undefined
    if (!to) return n
    const { voice: _was, ...rest } = n
    return { ...rest, staff: to.first, ...(to.voice === 1 ? {} : { voice: to.voice }) }
  })
  const repeated = stavesRepeatingWords(moved, used)
  const lowest = lowestVoicesSinging(moved, into)
  const notes = moved.map((n) =>
    n.lyrics &&
    n.hand === 'staff' &&
    (repeated.has(n.staff ?? 0) || (lowest.get(wordsPlace(n)) ?? 0) > (n.voice ?? 1))
      ? withoutLyrics(n)
      : n,
  )
  const staves = single.map((staff, place) => {
    const from = clefFrom.get(place)
    const clef = from === undefined ? undefined : single[from]?.clef
    return clef === undefined ? staff : { ...staff, clef }
  })
  const bars = music.bars.map((bar) => {
    const clefs = bar.clefs
    if (!clefs) return bar
    let moved = clefs
    for (const [first, from] of clefFrom) if (from !== first) moved = clefsMoved(moved, from, first)
    return moved === clefs ? bar : { ...bar, clefs: moved }
  })
  const placed = <P extends PartPlace>(part: P): P => {
    const to = part.hand === 'staff' ? into.get(part.staff ?? 0) : undefined
    return to ? { ...part, staff: to.first, ...(to.voice === 1 ? {} : { voice: to.voice }) } : part
  }
  return {
    music: {
      ...music,
      notes,
      staves,
      bars,
      ...(music.spans ? { spans: music.spans.map(placed) } : {}),
      ...(music.suspensionsHeld ? { suspensionsHeld: music.suspensionsHeld.map(placed) } : {}),
      ...(music.rests ? { rests: music.rests.map(placed) } : {}),
    },
    groups: used,
  }
}
