import type { StaffName } from '@/entities/piece'
import { transpositionOf, VOICE_IDS, VOICES, type VoiceId } from '@/features/edit-piece'
import type { Draft, EditorAction } from '@/features/score-editor'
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
      ? name === VOICES[voice].name.en || name === VOICES[voice].name.ru
      : name.en === VOICES[voice].name.en,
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
  const last = kinds.lastIndexOf(instrument)
  const count = kinds.filter((kind) => kind === instrument).length
  const fewer: EditorAction | null =
    last >= 0 && !(leadSheet && staves.length === 1) ? { type: 'removeStaff', place: last } : null
  if (staves.length >= MOST_STAVES) return { count, fewer, more: null }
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
      name: VOICES[instrument].name,
      clef: VOICES[instrument].clef,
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
    if (kind) ranges[singleStaff(place)] = VOICES[kind].range
  })
  return ranges
}
