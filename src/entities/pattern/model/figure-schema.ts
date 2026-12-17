import * as v from 'valibot'
import { parseFigure } from '@/shared/lib/arrangement'
import { contentOrder, filledText, parseRow, textFor, type Parsed } from '@/shared/lib/schema'
import { LEFT_FIGURE_GROUPS, RIGHT_FIGURE_GROUPS } from './types'

const readable = (text: string) => {
  try {
    parseFigure(text)
    return true
  } catch {
    return false
  }
}

const figureText = v.pipe(
  v.string(),
  v.check(readable, 'Expected figure events written as start/length tones'),
)

const eventsFigure = v.strictObject({
  kind: v.literal('events'),
  events: figureText,
  triplets: v.optional(v.boolean()),
  inThree: v.optional(figureText),
  onMajor: v.optional(figureText),
  inCompound: v.optional(figureText),
  inCompoundOnMajor: v.optional(figureText),
  inSix: v.optional(figureText),
})

const tuneFigure = v.variant('use', [
  v.strictObject({
    kind: v.literal('tune'),
    use: v.picklist(['double', 'harmony']),
    withoutTune: filledText,
  }),
  v.strictObject({
    kind: v.literal('tune'),
    use: v.literal('ends'),
    between: filledText,
    withoutTune: filledText,
  }),
])

const common = {
  id: filledText,
  order: contentOrder,
  name: textFor(true),
  defaultFor: v.optional(v.literal('withoutTune')),
}

const rightFigure = v.strictObject({
  ...common,
  hand: v.literal('rh'),
  group: v.picklist(RIGHT_FIGURE_GROUPS),
  figure: v.variant('kind', [eventsFigure, tuneFigure]),
})

const leftFigure = v.strictObject({
  ...common,
  hand: v.literal('lh'),
  group: v.picklist(LEFT_FIGURE_GROUPS),
  figure: eventsFigure,
})

export const figureSchema = v.pipe(
  v.variant('hand', [rightFigure, leftFigure]),
  v.check(
    (row) => row.id.startsWith(`${row.hand}-`) && row.id.length > row.hand.length + 1,
    'Expected the id to be the hand, a dash and the figure',
  ),
)

export type FigureRow = v.InferOutput<typeof figureSchema>
export type EventsFigureEntry = v.InferOutput<typeof eventsFigure>

export const figureCode = (row: FigureRow): string => row.id.slice(row.hand.length + 1)

export const parseFigureRow = (id: string, body: unknown): Parsed<FigureRow> =>
  parseRow(figureSchema, id, body)
