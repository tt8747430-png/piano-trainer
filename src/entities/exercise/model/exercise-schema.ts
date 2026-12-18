import * as v from 'valibot'
import { STAGES } from '@/entities/step/@x/exercise'
import { HANON_NUMBERS, HANON_RHYTHMS } from '@/shared/lib/exercise'
import { FINGERINGS } from '@/shared/lib/music'
import {
  contentOrder,
  filledText,
  inversion,
  list,
  parseRow,
  scaleKind,
  spelledNote,
  textFor,
  type Parsed,
} from '@/shared/lib/schema'
import { SWING_FEELS } from '@/shared/lib/schedule'
import {
  ARPEGGIO_QUALITIES,
  CHORD_TONES,
  FIGURE_IDS,
  OCTAVES,
  TONALITIES,
  VOICINGS,
} from './choice'
import { EXERCISE_DRILLS, EXERCISE_GROUPS } from './types'

const on = v.optional(v.literal(true))
const octaves = v.picklist(OCTAVES)
const figure = v.picklist(FIGURE_IDS)
const handOctave = v.optional(v.pipe(v.number(), v.integer()))
const fingers = v.pipe(v.string(), v.regex(/^[1-5]+$/))
const degree = v.pipe(v.number(), v.integer())
const held = v.strictObject({ degrees: list(degree), fingers })
const hanonFigure = v.strictObject({
  runs: v.pipe(
    v.array(
      v.strictObject({
        from: degree,
        times: v.pipe(
          v.number(),
          v.integer(),
          v.check((times) => times !== 0, 'A run plays at least once'),
        ),
        steps: list(degree),
        rh: fingers,
        lh: fingers,
      }),
    ),
    v.minLength(1),
    v.readonly(),
  ),
  end: v.optional(v.strictObject({ rh: held, lh: held })),
})

const fields = v.strictObject({
  root: v.picklist(['scale', 'chord', 'key']),
  kind: v.optional(list(scaleKind)),
  octaves: v.optional(list(octaves)),
  start: on,
  fingering: on,
  quality: on,
  inversion: v.optional(list(inversion)),
  figure: v.optional(list(figure)),
  voicing: on,
  from: on,
  tonality: on,
  hanon: on,
  rhythm: on,
  handOctaves: on,
})

const own = v.strictObject({
  root: v.optional(spelledNote),
  kind: v.optional(scaleKind),
  octaves: v.optional(octaves),
  start: v.optional(v.pipe(v.number(), v.integer(), v.minValue(0))),
  fingering: v.optional(v.picklist(FINGERINGS)),
  quality: v.optional(v.picklist(ARPEGGIO_QUALITIES)),
  inversion: v.optional(inversion),
  figure: v.optional(figure),
  voicing: v.optional(v.picklist(VOICINGS)),
  from: v.optional(v.picklist(CHORD_TONES)),
  tonality: v.optional(v.picklist(TONALITIES)),
  hanon: v.optional(v.picklist(HANON_NUMBERS)),
  rhythm: v.optional(v.picklist(HANON_RHYTHMS)),
  rhOctave: handOctave,
  lhOctave: handOctave,
})

function exerciseSchemas(published: boolean) {
  const text = textFor(published)
  return v.strictObject({
    id: filledText,
    order: contentOrder,
    drill: v.picklist(EXERCISE_DRILLS),
    group: v.picklist(EXERCISE_GROUPS),
    stage: v.picklist(STAGES),
    name: text,
    mark: v.optional(filledText),
    focus: v.optional(text),
    trains: text,
    how: text,
    numbers: v.optional(
      v.pipe(
        v.array(text),
        v.length(
          HANON_NUMBERS.length,
          `Expected what each of the ${HANON_NUMBERS.length} numbers trains`,
        ),
        v.readonly(),
      ),
    ),
    hanonFigures: v.optional(
      v.pipe(
        v.array(hanonFigure),
        v.length(
          HANON_NUMBERS.length,
          `Expected the figure of each of the ${HANON_NUMBERS.length} numbers`,
        ),
        v.readonly(),
      ),
    ),
    options: v.strictObject({ oneKey: on, bothHands: on }),
    fields,
    own,
    tempo: v.pipe(v.number(), v.integer(), v.minValue(1)),
    swing: v.picklist(SWING_FEELS),
  })
}

const published = exerciseSchemas(true)
const drafted = exerciseSchemas(false)

export const exerciseSchema = published

export type Exercise = v.InferOutput<typeof published>

export const parseExercise = (id: string, body: unknown): Parsed<Exercise> =>
  parseRow(published, id, body)

export const parseExerciseDraft = (id: string, body: unknown): Parsed<Exercise> =>
  parseRow(drafted, id, body)
