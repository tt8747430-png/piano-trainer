import { contentOfKind, perContentRevision } from '@/shared/api/content'
import { inContentOrder } from '@/shared/lib'
import type { EventFigure, EventPattern, Figure } from '@/shared/lib/arrangement'
import { figureCode, parseFigureRow, type EventsFigureEntry, type FigureRow } from './figure-schema'
import {
  eventFigure,
  LEFT_FIGURE_GROUPS,
  RIGHT_FIGURE_GROUPS,
  type FigureEntry,
  type FigureHand,
  type LeftFigureId,
  type RightFigureId,
} from './types'

interface FigureGroup<G extends string = string> {
  readonly id: G
  readonly figures: readonly string[]
}

export interface HandFigures<F extends Figure, G extends string = string> {
  readonly ids: readonly string[]
  readonly groups: readonly FigureGroup<G>[]
  has(id: unknown): id is string
  get(id: string): FigureEntry<F>
}

export interface FigureBook {
  readonly rh: HandFigures<Figure, (typeof RIGHT_FIGURE_GROUPS)[number]>
  readonly lh: HandFigures<EventFigure, (typeof LEFT_FIGURE_GROUPS)[number]>
  withoutTune(): EventPattern
}

const readEvents = ({ events, ...options }: EventsFigureEntry): EventFigure =>
  eventFigure(events, options)

function handFigures<F extends Figure, G extends string>(
  hand: FigureHand,
  rows: readonly FigureRow[],
  vocabulary: readonly G[],
  read: (row: FigureRow) => F,
): HandFigures<F, G> {
  const entries = new Map(
    rows.map((row) => [figureCode(row), { name: row.name, figure: read(row) }] as const),
  )
  const ids = [...entries.keys()]
  return {
    ids,
    groups: vocabulary
      .map((id) => ({
        id,
        figures: rows.filter((row) => row.group === id).map(figureCode),
      }))
      .filter((group) => group.figures.length > 0),
    has: (id): id is string => typeof id === 'string' && entries.has(id),
    get(id) {
      const entry = entries.get(id)
      if (!entry) throw new RangeError(`Figure ${hand}-${id} is not in the content`)
      return entry
    },
  }
}

const book = perContentRevision((): FigureBook => {
  const rows = inContentOrder(contentOfKind('figure', parseFigureRow))
  const ofHand = (hand: FigureHand) => rows.filter((row) => row.hand === hand)
  const events = new Map(
    ofHand('rh').flatMap((row) =>
      row.figure.kind === 'events' ? [[figureCode(row), readEvents(row.figure)] as const] : [],
    ),
  )
  const named = (id: string): EventFigure => {
    const figure = events.get(id)
    if (!figure) throw new RangeError(`Figure rh-${id} is not an events figure in the content`)
    return figure
  }
  const rh = handFigures('rh', ofHand('rh'), RIGHT_FIGURE_GROUPS, ({ figure }): Figure => {
    if (figure.kind === 'events') return readEvents(figure)
    const withoutTune = named(figure.withoutTune)
    return figure.use === 'ends'
      ? { kind: 'tune', use: 'ends', between: named(figure.between), withoutTune }
      : { kind: 'tune', use: figure.use, withoutTune }
  })
  const lh = handFigures('lh', ofHand('lh'), LEFT_FIGURE_GROUPS, ({ id, figure }) => {
    if (figure.kind !== 'events') throw new RangeError(`Figure ${id} is no events figure`)
    return readEvents(figure)
  })
  const defaultOf = (hand: FigureHand) => {
    const chosen = ofHand(hand).find((row) => row.defaultFor === 'withoutTune')
    if (!chosen) throw new Error(`figureBook: no ${hand} figure is the default without a tune`)
    return figureCode(chosen)
  }
  return {
    rh,
    lh,
    withoutTune() {
      const right = defaultOf('rh')
      const rhFigure = rh.get(right).figure
      if (rhFigure.kind !== 'events') throw new RangeError(`Figure rh-${right} is no events figure`)
      return { id: right, rh: rhFigure, lh: lh.get(defaultOf('lh')).figure }
    },
  }
})

export const figureBook = (): FigureBook => book()

export const isRightFigureId = (value: unknown): value is RightFigureId => book().rh.has(value)

export const isLeftFigureId = (value: unknown): value is LeftFigureId => book().lh.has(value)
