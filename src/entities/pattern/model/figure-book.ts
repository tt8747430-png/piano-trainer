import type { LocalText } from '@piano/ui/lib'
import { groupsOf } from '@/entities/group/@x/pattern'
import { contentOfKind, perContentRevision } from '@/shared/api/content'
import { inContentOrder } from '@/shared/lib'
import type { EventFigure, EventPattern, Figure } from '@piano/music/arrangement'
import { figureCode, parseFigureRow, type EventsFigureEntry, type FigureRow } from './figure-schema'
import {
  eventFigure,
  type FigureEntry,
  type FigureHand,
  type LeftFigureId,
  type RightFigureId,
} from './types'

interface FigureGroup {
  readonly id: string
  readonly name: LocalText
  readonly figures: readonly string[]
}

export interface HandFigures<F extends Figure> {
  readonly ids: readonly string[]
  readonly groups: readonly FigureGroup[]
  has(id: unknown): id is string
  get(id: string): FigureEntry<F>
}

interface FigureBook {
  readonly rh: HandFigures<Figure>
  readonly lh: HandFigures<EventFigure>
  withoutTune(): EventPattern
}

const readEvents = ({ events, ...options }: EventsFigureEntry): EventFigure =>
  eventFigure(events, options)

const GROUP_LIST = { rh: 'rh-figure-group', lh: 'lh-figure-group' } as const

function handFigures<F extends Figure>(
  hand: FigureHand,
  rows: readonly FigureRow[],
  read: (row: FigureRow) => F | undefined,
): HandFigures<F> {
  const entries = new Map(
    rows.flatMap((row) => {
      const figure = read(row)
      return figure ? [[figureCode(row), { name: row.name, figure }] as const] : []
    }),
  )
  const ids = [...entries.keys()]
  return {
    ids,
    groups: groupsOf(GROUP_LIST[hand])
      .map(({ key: id, name }) => ({
        id,
        name,
        figures: rows
          .filter((row) => row.group === id)
          .map(figureCode)
          .filter((code) => entries.has(code)),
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
  const rh = handFigures('rh', ofHand('rh'), ({ figure }): Figure | undefined => {
    if (figure.kind === 'events') return readEvents(figure)
    const withoutTune = events.get(figure.withoutTune)
    if (!withoutTune) return undefined
    if (figure.use !== 'ends') return { kind: 'tune', use: figure.use, withoutTune }
    const between = events.get(figure.between)
    return between && { kind: 'tune', use: 'ends', between, withoutTune }
  })
  const lh = handFigures('lh', ofHand('lh'), ({ figure }) =>
    figure.kind === 'events' ? readEvents(figure) : undefined,
  )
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

export const hasFigures = ({ rh, lh }: { readonly rh: string; readonly lh: string }): boolean =>
  book().rh.has(rh) && book().lh.has(lh)

export const isRightFigureId = (value: unknown): value is RightFigureId => book().rh.has(value)

export const isLeftFigureId = (value: unknown): value is LeftFigureId => book().lh.has(value)
