import { type StaffName, type Draft } from '@/entities/piece'
import {
  lowerClefOf,
  transpositionOf,
  VOICE_IDS,
  voiceInfo,
  type VoiceId,
  type EditorAction,
} from '@/features/edit-score'
import {
  PIANO_RANGE,
  singleStaff,
  type NoteRange,
  type NoteRanges,
  type StaffId,
} from '@/shared/lib/notation'

const MOST_STAVES = 8

type ScoreInstrument = 'piano' | VoiceId | 'staff'

export function voiceOf(name: StaffName | undefined): VoiceId | undefined {
  if (name === undefined) return undefined
  return VOICE_IDS.find((voice) =>
    typeof name === 'string'
      ? name === voiceInfo(voice).name.en || name === voiceInfo(voice).name.ru
      : name.en === voiceInfo(voice).name.en,
  )
}

interface InstrumentCount {
  readonly count: number
  readonly fewer: EditorAction | null
  readonly more: EditorAction | null
}

const instrumentOf = (name: StaffName | undefined): VoiceId | 'staff' => voiceOf(name) ?? 'staff'

export function instrumentCount(draft: Draft, instrument: ScoreInstrument): InstrumentCount {
  const { staves, leadSheet } = draft
  if (instrument === 'piano')
    return {
      count: leadSheet ? 0 : 1,
      fewer: !leadSheet && staves.length > 0 ? { type: 'piano', hidden: true } : null,
      more: leadSheet ? { type: 'piano', hidden: false } : null,
    }
  const kinds = staves.map((staff) => instrumentOf(staff.name))
  const lowerClef = instrument === 'staff' ? undefined : lowerClefOf(instrument)
  const size = lowerClef === undefined ? 1 : 2
  const last = kinds.lastIndexOf(instrument)
  const count = Math.ceil(kinds.filter((kind) => kind === instrument).length / size)
  const fewer: EditorAction | null =
    last >= 0 && !(leadSheet && staves.length === size)
      ? { type: 'removeStaff', place: Math.max(0, last - size + 1), count: size }
      : null
  if (staves.length + size > MOST_STAVES) return { count, fewer, more: null }
  if (instrument === 'staff')
    return { count, fewer, more: { type: 'addStaff', place: staves.length } }
  const order = VOICE_IDS.indexOf(instrument)
  const lower = kinds.findIndex((kind) => kind !== 'staff' && VOICE_IDS.indexOf(kind) > order)
  const place = last >= 0 ? last + 1 : lower >= 0 ? lower : staves.length
  return {
    count,
    fewer,
    more: {
      type: 'addStaff',
      place,
      name: voiceInfo(instrument).name,
      clef: voiceInfo(instrument).clef,
      ...(lowerClef === undefined ? {} : { lower: lowerClef }),
      ...(transpositionOf(instrument) ? { transposition: transpositionOf(instrument) } : {}),
    },
  }
}

export const NEW_INSTRUMENTS: readonly ScoreInstrument[] = ['piano', ...VOICE_IDS, 'staff']

export function noteRanges(draft: Pick<Draft, 'staves' | 'leadSheet'>): NoteRanges {
  const ranges: Partial<Record<StaffId, NoteRange>> = draft.leadSheet
    ? {}
    : { treble: PIANO_RANGE, bass: PIANO_RANGE }
  draft.staves.forEach((staff, place) => {
    const kind = voiceOf(staff.name)
    if (kind) ranges[singleStaff(place)] = voiceInfo(kind).range
  })
  return ranges
}
