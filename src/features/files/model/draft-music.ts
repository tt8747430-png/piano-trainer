import type { PlacedNote } from '@piano/music/arrangement'
import {
  HAND_IDS,
  barsOf,
  forcesOf,
  placedRest,
  placedSpan,
  type Draft,
  type NoteLayer,
} from '@/entities/piece'
import { barMarksOf, chordSymbol, keySignature, TICKS_PER_BEAT } from '@piano/music'
import { singleStaff, staffPlace, type TimedMusic, type TimedNote } from '@piano/music/notation'

const playedBy = (layer: NoteLayer): Pick<TimedNote, 'hand' | 'staff'> =>
  layer === 'rh' || layer === 'lh' ? { hand: layer } : { hand: 'staff', staff: staffPlace(layer) }

const timed = (notes: readonly PlacedNote[], layer: NoteLayer): TimedNote[] =>
  notes.map((n) => ({
    midi: n.midi,
    spelled: n.spelled,
    ...playedBy(layer),
    startTick: n.startTick,
    durationTicks: n.durationTicks,
    ...(n.finger === undefined ? {} : { finger: n.finger }),
    ...(n.marks ? { marks: n.marks } : {}),
    ...(n.lyrics ? { lyrics: n.lyrics } : {}),
    ...(n.voice ? { voice: n.voice } : {}),
    ...(n.cross ? { cross: n.cross } : {}),
    ...(n.courtesy ? { courtesy: n.courtesy } : {}),
  }))

function ossiaOf(draft: Draft): Pick<TimedMusic, 'ossia'> {
  const ossia = HAND_IDS.flatMap((hand) => timed(draft.ossia?.[hand] ?? [], hand))
  return ossia.length > 0 ? { ossia } : {}
}

function spannedOf(draft: Draft): Pick<TimedMusic, 'spans' | 'ossiaSpans' | 'rests'> {
  const spans = draft.spans.filter((span) => !span.ossia).map((span) => placedSpan(span))
  const ossiaSpans = draft.spans.filter((span) => span.ossia).map((span) => placedSpan(span))
  const rests = draft.rests.map((rest) => placedRest(rest))
  return {
    ...(spans.length > 0 ? { spans } : {}),
    ...(ossiaSpans.length > 0 ? { ossiaSpans } : {}),
    ...(rests.length > 0 ? { rests } : {}),
  }
}

export function draftMusic(draft: Draft, headings: readonly string[] = []): TimedMusic {
  const notes = [
    ...draft.staves.flatMap((staff, place) => timed(staff.notes, singleStaff(place))),
    ...HAND_IDS.flatMap((hand) => timed(draft.hands[hand], hand)),
  ]
  const placed = barsOf(draft)
  const forces = forcesOf(draft)
  const bars = placed.map(({ start, bar, index, section }) => {
    const before = placed[index - 1]
    const heading = headings[section]
    const opens = before === undefined || headings[before.section] !== heading
    const { key, meter, grouping } = forces[index] ?? draft
    const announced = forces[index]?.timeAnnounced
    return {
      startTick: start,
      beats: bar.ticks / TICKS_PER_BEAT,
      ...(index === 0 ? { tempo: draft.tempo } : {}),
      ...barMarksOf(bar),
      ...(keySignature(key) !== keySignature(draft.key) || key.minor !== draft.key.minor
        ? { key }
        : {}),
      ...(meter === draft.meter ? {} : { meter }),
      ...(grouping ? { grouping } : {}),
      ...(announced ? { timeAnnounced: true as const } : {}),
      ...(bar.clefs ? { clefs: bar.clefs } : {}),
      ...(heading && opens ? { heading } : {}),
    }
  })
  const chords = placed.flatMap(({ start, bar }) =>
    bar.chords.map(({ at, chord, look }) => ({
      startTick: start + at,
      symbol: chordSymbol(chord),
      ...(look ? { look } : {}),
    })),
  )
  return {
    key: draft.key,
    meter: draft.meter,
    ...(draft.timeSymbol ? { timeSymbol: true } : {}),
    ...(draft.timeHidden ? { timeHidden: true } : {}),
    ...(draft.tempoUnit ? { tempoUnit: draft.tempoUnit } : {}),
    ...(draft.tempoTo ? { tempoTo: draft.tempoTo } : {}),
    ...(draft.tempoText ? { tempoText: draft.tempoText } : {}),
    bars,
    notes,
    ...ossiaOf(draft),
    ...spannedOf(draft),
    chords,
    ...(draft.pedal.length > 0 ? { pedal: draft.pedal } : {}),
    ...(draft.staves.length > 0
      ? {
          staves: draft.staves.map(({ clef, transposition, extra }) => ({
            clef,
            ...(transposition ? { transposition } : {}),
            ...(extra ? { extra } : {}),
          })),
        }
      : {}),
    ...(draft.pianoAt === undefined ? {} : { pianoAt: draft.pianoAt }),
  }
}
