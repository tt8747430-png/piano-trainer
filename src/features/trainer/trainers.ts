import {
  CHORD_QUALITIES,
  INTERVAL_GROUPS,
  lastInversion,
  LETTERS,
  midi,
  note,
  noteFromParam,
  noteParam,
  parseNoteInOctave,
  PIANO,
  SCALE_KINDS,
  scaleSkill,
  signatureKey,
  spellChord,
  type NoteParam,
} from '@piano/music'
import { INTERVAL_WAYS } from '@/shared/lib/schedule'
import type { Asks, ChordItem } from './draw'
import { CADENCE_LEVEL, CADENCE_LEVELS } from './ladders/cadences'
import { CHORD_LEVELS, chordLevel } from './ladders/chords'
import {
  EAR_SCALES,
  INTERVAL_LEVEL,
  INTERVAL_LEVELS,
  SCALE_EAR_LEVEL,
  SCALE_EAR_LEVELS,
  SIMPLE_INTERVALS,
} from './ladders/ear'
import {
  DEGREE_LEVEL,
  DEGREE_LEVELS,
  PROGRESSION_LEVEL,
  PROGRESSION_LEVELS,
  ROLE_LEVEL,
  ROLE_LEVELS,
  SIGNATURE_LEVEL,
  SIGNATURE_LEVELS,
} from './ladders/keys'
import { NOTE_LEVELS, NOTE_RANGE, noteLevel, rangeNotes } from './ladders/notes'
import { SCALE_LEVEL_KINDS, SCALE_LEVELS } from './ladders/scales'
import { TERM_LEVELS, termsOf } from './ladders/terms'
import {
  CARD_SIDES,
  CUSTOM,
  DRILLS,
  drillsOf,
  readList,
  type CardSide,
  type Drill,
  type TrainerId,
  type TrainerView,
} from './trainer-view'

type CustomField =
  | 'chords'
  | 'roots'
  | 'inversions'
  | 'scales'
  | 'intervals'
  | 'ways'
  | 'kinds'
  | 'descending'
  | 'range'
  | 'accidentals'

export interface Trainer {
  readonly id: TrainerId
  readonly levels: readonly string[]
  readonly custom: readonly CustomField[]
  readonly sides: readonly CardSide[]
  asks(level: string, view: TrainerView): Asks
}

const KEY_ROOTS: readonly NoteParam[] = [0, 1, 2, 3, 4, 5, 6, 7, -1, -2, -3, -4, -5, -6, -7].map(
  (count) => noteParam(signatureKey(count, false).tonic),
)

export const CUSTOM_CHOICES = {
  chords: CHORD_QUALITIES,
  roots: KEY_ROOTS,
  scales: SCALE_KINDS,
  intervals: [...INTERVAL_GROUPS.simple.slice(1), ...INTERVAL_GROUPS.compound],
  ways: INTERVAL_WAYS,
  kinds: EAR_SCALES,
} as const

export const CUSTOM_OWN = {
  chords: ['maj', 'min'],
  roots: LETTERS.map((letter) => noteParam(note(letter))),
  scales: ['major', 'natural', 'harmonic'],
  intervals: SIMPLE_INTERVALS,
  ways: ['up'],
  kinds: ['major', 'natural', 'harmonic'],
} as const satisfies {
  readonly [List in keyof typeof CUSTOM_CHOICES]: readonly (typeof CUSTOM_CHOICES)[List][number][]
}

export const orOwn = <T>(read: readonly T[], own: readonly T[]): readonly T[] =>
  read.length > 0 ? read : own

const levelIn = <L extends string>(levels: readonly [L, ...L[]], level: string): L =>
  levels.find((each) => each === level) ?? levels[0]

const customRoots = (view: TrainerView) =>
  orOwn(readList(view.roots, CUSTOM_CHOICES.roots), CUSTOM_OWN.roots).map(noteFromParam)

function customChords(view: TrainerView): ChordItem[] {
  const qualities = orOwn(readList(view.chords, CUSTOM_CHOICES.chords), CUSTOM_OWN.chords)
  return qualities.flatMap((quality) =>
    customRoots(view).flatMap((root) => {
      const last = lastInversion(spellChord(root, quality).length)
      const inversions =
        view.inversions === true ? Array.from({ length: last + 1 }, (_, i) => i) : [null]
      return inversions.map((inversion) => ({ root, quality, inversion }))
    }),
  )
}

const drillIn = (drills: readonly Drill[], view: TrainerView): Drill =>
  view.drill !== undefined && drills.includes(view.drill) ? view.drill : (drills[0] ?? 'quiz')

export const drillOf = (trainer: Trainer, view: TrainerView): Drill | undefined =>
  drillsOf(trainer.id).length > 0 ? drillIn(drillsOf(trainer.id), view) : undefined

const pianoKey = (text: string | undefined) => {
  const key = parseNoteInOctave(text ?? '')?.midi
  return key !== undefined && key >= PIANO.from && key <= PIANO.to ? key : undefined
}

function customNotes(view: TrainerView) {
  const from = pianoKey(view.from) ?? NOTE_RANGE.from
  const to = pianoKey(view.to) ?? NOTE_RANGE.to
  const notes = rangeNotes(
    midi(Math.min(from, to)),
    midi(Math.max(from, to)),
    view.accidentals === true,
  )
  return notes.length > 0 ? notes : rangeNotes(NOTE_RANGE.from, NOTE_RANGE.to, false)
}

const CADENCE_SIDES = ['name', 'staff'] as const satisfies readonly CardSide[]

const TRAINERS: Readonly<Record<TrainerId, Trainer>> = {
  chords: {
    id: 'chords',
    levels: CHORD_LEVELS,
    custom: ['chords', 'roots', 'inversions'],
    sides: CARD_SIDES,
    asks: (level, view) => {
      return {
        kind: 'chords',
        drill: drillIn(DRILLS, view),
        chords: level === CUSTOM ? customChords(view) : chordLevel(levelIn(CHORD_LEVELS, level)),
        show: view.show ?? 'name',
        arpeggio: view.arpeggio === true,
      }
    },
  },
  intervals: {
    id: 'intervals',
    levels: INTERVAL_LEVELS,
    custom: ['intervals', 'roots', 'ways'],
    sides: CARD_SIDES,
    asks: (level, view) => {
      const drill = drillIn(DRILLS, view)
      const show = view.show ?? 'name'
      if (level !== CUSTOM)
        return {
          kind: 'intervals',
          drill,
          show,
          ...INTERVAL_LEVEL[levelIn(INTERVAL_LEVELS, level)],
        }
      return {
        kind: 'intervals',
        drill,
        show,
        intervals: orOwn(readList(view.intervals, CUSTOM_CHOICES.intervals), CUSTOM_OWN.intervals),
        ways: orOwn(readList(view.ways, CUSTOM_CHOICES.ways), CUSTOM_OWN.ways),
        roots: customRoots(view),
      }
    },
  },
  'build-scale': {
    id: 'build-scale',
    levels: SCALE_LEVELS,
    custom: ['scales'],
    sides: [],
    asks: (level, view) => ({
      kind: 'skills',
      skills: (level === CUSTOM
        ? orOwn(readList(view.scales, CUSTOM_CHOICES.scales), CUSTOM_OWN.scales)
        : SCALE_LEVEL_KINDS[levelIn(SCALE_LEVELS, level)]
      ).map(scaleSkill),
    }),
  },
  'scales-by-ear': {
    id: 'scales-by-ear',
    levels: SCALE_EAR_LEVELS,
    custom: ['kinds', 'descending'],
    sides: [],
    asks: (level, view) =>
      level === CUSTOM
        ? {
            kind: 'scales',
            kinds: orOwn(readList(view.kinds, CUSTOM_CHOICES.kinds), CUSTOM_OWN.kinds),
            descending: view.descending === true,
          }
        : { kind: 'scales', ...SCALE_EAR_LEVEL[levelIn(SCALE_EAR_LEVELS, level)] },
  },
  'reading-notes': {
    id: 'reading-notes',
    levels: NOTE_LEVELS,
    custom: ['range', 'accidentals'],
    sides: [],
    asks: (level, view) => ({
      kind: 'notes',
      notes: level === CUSTOM ? customNotes(view) : noteLevel(levelIn(NOTE_LEVELS, level)),
    }),
  },
  'key-signatures': {
    id: 'key-signatures',
    levels: SIGNATURE_LEVELS,
    custom: [],
    sides: [],
    asks: (level) => ({
      kind: 'signatures',
      keys: SIGNATURE_LEVEL[levelIn(SIGNATURE_LEVELS, level)],
    }),
  },
  'key-degrees': {
    id: 'key-degrees',
    levels: DEGREE_LEVELS,
    custom: [],
    sides: [],
    asks: (level) => ({ kind: 'degrees', keys: DEGREE_LEVEL[levelIn(DEGREE_LEVELS, level)] }),
  },
  'chord-role': {
    id: 'chord-role',
    levels: ROLE_LEVELS,
    custom: [],
    sides: [],
    asks: (level) => ({ kind: 'roles', ...ROLE_LEVEL[levelIn(ROLE_LEVELS, level)] }),
  },
  'progressions-by-ear': {
    id: 'progressions-by-ear',
    levels: PROGRESSION_LEVELS,
    custom: [],
    sides: [],
    asks: (level) => ({
      kind: 'progressions',
      ...PROGRESSION_LEVEL[levelIn(PROGRESSION_LEVELS, level)],
    }),
  },
  cadences: {
    id: 'cadences',
    levels: CADENCE_LEVELS,
    custom: [],
    sides: CADENCE_SIDES,
    asks: (level, view) => ({
      kind: 'cadences',
      drill: drillIn(DRILLS, view),
      ...CADENCE_LEVEL[levelIn(CADENCE_LEVELS, level)],
      show: view.show === 'staff' ? 'staff' : 'name',
    }),
  },
  terms: {
    id: 'terms',
    levels: TERM_LEVELS,
    custom: [],
    sides: [],
    asks: (level) => ({ kind: 'terms', terms: termsOf(levelIn(TERM_LEVELS, level)) }),
  },
}

export const trainerOf = (id: TrainerId): Trainer => TRAINERS[id]

export function levelOf(trainer: Trainer, view: TrainerView): string {
  const { level } = view
  if (level === CUSTOM && trainer.custom.length > 0) return CUSTOM
  return level !== undefined && trainer.levels.includes(level) ? level : (trainer.levels[0] ?? '')
}

export function ownTrainerView(trainer: Trainer, view: TrainerView): TrainerView {
  const level = levelOf(trainer, view)
  const own = level === (trainer.levels[0] ?? '') ? undefined : level
  return own === view.level ? view : { ...view, level: own }
}

export const runKeyOf = (trainer: Trainer, level: string, drill?: Drill) =>
  `${trainer.id}:${drill && drillsOf(trainer.id).length > 0 ? `${drill}:` : ''}${level}` as const

export const LADDERS = {
  chords: CHORD_LEVELS,
  scales: SCALE_LEVELS,
  intervals: INTERVAL_LEVELS,
  scalesByEar: SCALE_EAR_LEVELS,
  notes: NOTE_LEVELS,
  signatures: SIGNATURE_LEVELS,
  degrees: DEGREE_LEVELS,
  roles: ROLE_LEVELS,
  progressions: PROGRESSION_LEVELS,
  cadences: CADENCE_LEVELS,
  terms: TERM_LEVELS,
} as const
type Ladder = keyof typeof LADDERS

const LADDER_OF: Readonly<Record<TrainerId, Ladder>> = {
  chords: 'chords',
  intervals: 'intervals',
  'build-scale': 'scales',
  'scales-by-ear': 'scalesByEar',
  'reading-notes': 'notes',
  'key-signatures': 'signatures',
  'key-degrees': 'degrees',
  'chord-role': 'roles',
  'progressions-by-ear': 'progressions',
  cadences: 'cadences',
  terms: 'terms',
}

export const ladderOf = (id: TrainerId): Ladder => LADDER_OF[id]
