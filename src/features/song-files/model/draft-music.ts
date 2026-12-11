import { HAND_IDS } from '@/entities/piece'
import {
  barsOf,
  lyricsLayer,
  sectionKey,
  sectionMeter,
  type Draft,
  type DraftNote,
  type NoteLayer,
} from '@/features/score-editor'
import { barMarksOf, chordSymbol, keySignature, TICKS_PER_BEAT } from '@/shared/lib/music'
import { singleStaff, staffPlace, type TimedMusic, type TimedNote } from '@/shared/lib/notation'

const playedBy = (layer: NoteLayer): Pick<TimedNote, 'hand' | 'staff'> =>
  layer === 'rh' || layer === 'lh' ? { hand: layer } : { hand: 'staff', staff: staffPlace(layer) }

const timed = (notes: readonly DraftNote[], layer: NoteLayer, sings: boolean): TimedNote[] =>
  notes.map((n) => ({
    midi: n.midi,
    spelled: n.spelled,
    ...playedBy(layer),
    startTick: n.startTick,
    durationTicks: n.durationTicks,
    ...(n.finger === undefined ? {} : { finger: n.finger }),
    ...(n.marks ? { marks: n.marks } : {}),
    ...(sings && n.lyrics ? { lyrics: n.lyrics } : {}),
    ...(n.voice ? { voice: n.voice } : {}),
    ...(n.cross ? { cross: n.cross } : {}),
    ...(n.courtesy ? { courtesy: n.courtesy } : {}),
  }))

function ossiaOf(draft: Draft): Pick<TimedMusic, 'ossia'> {
  const ossia = HAND_IDS.flatMap((hand) => timed(draft.ossia?.[hand] ?? [], hand, false))
  return ossia.length > 0 ? { ossia } : {}
}

export function draftMusic(draft: Draft): TimedMusic {
  const sung = lyricsLayer(draft)
  const notes = [
    ...draft.staves.flatMap((staff, place) =>
      timed(staff.notes, singleStaff(place), sung === singleStaff(place)),
    ),
    ...HAND_IDS.flatMap((hand) => timed(draft.hands[hand], hand, sung === hand)),
  ]
  const placed = barsOf(draft)
  const bars = placed.map(({ start, bar, section, index }) => {
    const key = sectionKey(draft, section)
    const meter = sectionMeter(draft, section)
    return {
      startTick: start,
      beats: bar.ticks / TICKS_PER_BEAT,
      ...(index === 0 ? { tempo: draft.tempo } : {}),
      ...barMarksOf(bar),
      ...(keySignature(key) !== keySignature(draft.key) || key.minor !== draft.key.minor
        ? { key }
        : {}),
      ...(meter === draft.meter ? {} : { meter }),
      ...(bar.clefs ? { clefs: bar.clefs } : {}),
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
    ...(draft.tempoUnit ? { tempoUnit: draft.tempoUnit } : {}),
    ...(draft.tempoTo ? { tempoTo: draft.tempoTo } : {}),
    ...(draft.tempoText ? { tempoText: draft.tempoText } : {}),
    bars,
    notes,
    ...ossiaOf(draft),
    chords,
    ...(draft.pedal.length > 0 ? { pedal: draft.pedal } : {}),
    ...(draft.staves.length > 0
      ? {
          staves: draft.staves.map(({ clef, transposition }) =>
            transposition ? { clef, transposition } : { clef },
          ),
        }
      : {}),
  }
}
