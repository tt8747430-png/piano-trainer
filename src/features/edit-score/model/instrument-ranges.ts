import { type StaffName, type Draft } from '@/entities/piece'
import {
  lowerClefOf,
  transpositionOf,
  INSTRUMENT_IDS,
  instrumentInfo,
  type InstrumentId,
} from '../make-song'
import { type EditorAction } from './state'
import {
  PIANO_RANGE,
  singleStaff,
  type NoteRange,
  type NoteRanges,
  type StaffId,
} from '@piano/music/notation'

const MOST_STAVES = 8

export type ScoreInstrument = InstrumentId | 'staff'

export const unnumbered = (name: string): string => name.replace(/\s\d+$/, '')

export function instrumentNamed(name: StaffName | undefined): InstrumentId | undefined {
  if (name === undefined) return undefined
  const said = unnumbered(typeof name === 'string' ? name : name.en)
  return INSTRUMENT_IDS.find((id) => {
    const { en, ru } = instrumentInfo(id).name
    return said === en || (typeof name === 'string' && said === ru)
  })
}

interface InstrumentCount {
  readonly count: number
  readonly fewer: EditorAction | null
  readonly more: EditorAction | null
}

const instrumentOf = (name: StaffName | undefined): InstrumentId | 'staff' =>
  instrumentNamed(name) ?? 'staff'

export function instrumentCount(draft: Draft, instrument: ScoreInstrument): InstrumentCount {
  const { staves, leadSheet } = draft
  const kinds = staves.map((staff) => instrumentOf(staff.name))
  const lowerClef = instrument === 'staff' ? undefined : lowerClefOf(instrument)
  const size = lowerClef === undefined ? 1 : 2
  const last = kinds.lastIndexOf(instrument)
  const count =
    Math.ceil(kinds.filter((kind) => kind === instrument).length / size) +
    (instrument === 'piano' && !leadSheet ? 1 : 0)
  const fewer: EditorAction | null =
    last >= 0 && !(leadSheet && staves.length === size)
      ? { type: 'removeStaff', place: Math.max(0, last - size + 1), count: size }
      : null
  if (instrument === 'piano' && leadSheet)
    return { count, fewer, more: { type: 'piano', hidden: false } }
  if (staves.length + size > MOST_STAVES) return { count, fewer, more: null }
  if (instrument === 'staff')
    return { count, fewer, more: { type: 'addStaff', place: staves.length } }
  const order = INSTRUMENT_IDS.indexOf(instrument)
  const lower = kinds.findIndex((kind) => kind !== 'staff' && INSTRUMENT_IDS.indexOf(kind) > order)
  const pianoAt = leadSheet ? staves.length : (draft.pianoAt ?? staves.length)
  const place =
    instrument === 'piano'
      ? Math.max(last + 1, pianoAt)
      : last >= 0
        ? last + 1
        : lower >= 0
          ? lower
          : pianoAt
  const belowPiano = instrument === 'piano' || last >= pianoAt || lower >= pianoAt
  return {
    count,
    fewer,
    more: {
      type: 'addStaff',
      place,
      ...(belowPiano ? { belowPiano } : {}),
      name: instrumentInfo(instrument).name,
      clef: instrumentInfo(instrument).clef,
      ...(lowerClef === undefined ? {} : { lower: lowerClef }),
      ...(transpositionOf(instrument) ? { transposition: transpositionOf(instrument) } : {}),
    },
  }
}

export function noteRanges(draft: Pick<Draft, 'staves' | 'leadSheet'>): NoteRanges {
  const ranges: Partial<Record<StaffId, NoteRange>> = draft.leadSheet
    ? {}
    : { treble: PIANO_RANGE, bass: PIANO_RANGE }
  draft.staves.forEach((staff, place) => {
    const kind = instrumentNamed(staff.name)
    if (kind) ranges[singleStaff(place)] = instrumentInfo(kind).range
  })
  return ranges
}
