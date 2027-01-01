import {
  bothHands,
  noteFromParam,
  voiceProgression,
  type Key,
  type NoteParam,
  type ReferenceInterval,
  type ScaleKind,
} from '@piano/music'
import type { StaffId, TimedMusic } from '@piano/music/notation'
import {
  intervalSounds,
  noteLine,
  runSounds,
  twoHands,
  walkSounds,
  type NoteLineMeter,
  type NoteSound,
} from '@/shared/lib/schedule'
import type { RowChord } from './chord-row'
import { intervalExample } from './interval-example'
import { scaleExample } from './scale-example'

export const ROW_TEMPO = 84

export const rowOnsets = (count: number): number[] =>
  Array.from({ length: count }, (_, place) => (place * 2 * 60) / ROW_TEMPO)
export const LINE_TEMPO = 72
export const STAFF_TEMPO = 120
export const RUN_TEMPO = 96

export interface WrittenLine {
  readonly notes: string
  readonly bass?: string | undefined
  readonly clef: StaffId
  readonly meter: NoteLineMeter
  readonly key: Key
}

export function leadLine({ notes, bass, clef, meter, key }: WrittenLine): TimedMusic {
  return noteLine(notes, { hand: bass === undefined && clef === 'bass' ? 'lh' : 'rh', meter, key })
}

export function writtenLine(line: WrittenLine): TimedMusic {
  const lead = leadLine(line)
  const { bass, meter, key } = line
  return bass === undefined ? lead : twoHands(lead, noteLine(bass, { hand: 'lh', meter, key }))
}

export const lineSounds = (line: WrittenLine): NoteSound[] =>
  runSounds(writtenLine(line), LINE_TEMPO)

export const scaleSounds = (root: NoteParam, kind: ScaleKind): NoteSound[] =>
  runSounds(scaleExample(noteFromParam(root), kind).music, RUN_TEMPO)

export const rowSounds = (chords: readonly RowChord[]): NoteSound[] =>
  walkSounds(voiceProgression(chords.map(({ chord }) => chord)).map(bothHands), {
    arpeggio: false,
    tempo: ROW_TEMPO,
  })

export function intervalHeard(root: NoteParam, name: ReferenceInterval): NoteSound[] {
  const { low, high } = intervalExample(noteFromParam(root), name)
  return intervalSounds(low, high, 'up')
}
