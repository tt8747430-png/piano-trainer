import { bassFiguresText, parseBassFigures, type FigureSign, type PlainFigure } from '@piano/music'
import { figureRowsAt, inRows, type ScoreEvent, type ScoreSuspension } from '@piano/music/notation'
import { childOf, childrenOf, numberAt, tag, text, textAt, type XmlElement } from './xml'

const SIGN_XML: Readonly<Record<FigureSign, string>> = {
  '##': 'sharp-sharp',
  bb: 'flat-flat',
  '#': 'sharp',
  b: 'flat',
  n: 'natural',
  '+': 'plus',
}
const SIGN_READ: ReadonlyMap<string, FigureSign> = new Map<string, FigureSign>([
  ['sharp-sharp', '##'],
  ['double-sharp', '##'],
  ['flat-flat', 'bb'],
  ['sharp', '#'],
  ['flat', 'b'],
  ['natural', 'n'],
  ['plus', '+'],
  ['cross', '+'],
  ['vertical', '+'],
  ['slash', '+'],
  ['back-slash', '+'],
  ['backslash', '+'],
])

export interface FigureRow extends PlainFigure {
  readonly extend?: 'start' | 'stop'
}

interface FigureChange {
  readonly after: number
  readonly rows: readonly FigureRow[]
  readonly lasts?: number
}

export const isWritten = ({ before, number, after }: FigureRow): boolean =>
  before !== undefined || number !== undefined || after !== undefined

const figureRows = (written: string): FigureRow[] =>
  (parseBassFigures(written) ?? []).map(({ resolution, ...figure }) =>
    resolution ? { ...figure, extend: 'start' } : figure,
  )

const resolutionRows = (written: string): FigureRow[] =>
  (parseBassFigures(written) ?? []).map(({ resolution }) =>
    resolution ? { ...resolution, extend: 'stop' } : {},
  )

export function figuredBassRun(changes: readonly FigureChange[], length: number): string {
  const [first] = changes
  if (!first) return ''
  const timed =
    first.after > 0 || changes.length > 1 || changes.some(({ lasts }) => lasts !== undefined)
  const wait =
    first.after > 0
      ? tag(
          'figured-bass',
          { 'print-object': 'no' },
          tag('figure', {}),
          text('duration', first.after),
        )
      : ''
  const shown = changes.map(({ after, rows, lasts = length - after }, at) => {
    const next = changes[at + 1]
    return figuredBassXml(rows, timed ? (next ? next.after - after : lasts) : undefined)
  })
  return wait + shown.join('')
}

export function figuredBassUnder(
  event: ScoreEvent,
  length: number,
  suspensions: readonly Pick<ScoreSuspension, 'from' | 'to' | 'figures'>[],
): string {
  const changes = new Map<number, FigureChange>()
  const add = (tick: number, from: number, figures: readonly FigureRow[], lasts?: number) => {
    const after = tick - event.tick
    const was = changes.get(after)?.rows ?? []
    const rows = inRows(figures, figureRowsAt(suspensions, from, figures.length), {})
    changes.set(after, {
      after,
      rows: Array.from({ length: Math.max(was.length, rows.length) }, (_, row) => {
        const [there = {}, here = {}] = [was[row], rows[row]]
        return isWritten(here) ? here : there
      }),
      ...(lasts === undefined ? {} : { lasts }),
    })
  }
  for (const { tick, marks } of [
    { tick: event.tick, marks: event.marks },
    ...(event.kind === 'notes' ? (event.within ?? []) : []),
  ]) {
    if (!marks?.figures) continue
    const held = suspensions.find(({ from }) => from === tick)
    add(tick, tick, figureRows(marks.figures), held && held.to - held.from)
  }
  for (const { from, to, figures } of suspensions)
    if (to >= event.tick && to < event.tick + length) add(to, from, resolutionRows(figures))
  return figuredBassRun(
    [...changes.values()].toSorted((a, b) => a.after - b.after),
    length,
  )
}

export interface FiguresRead {
  readonly at: number
  readonly rows: readonly FigureRow[]
}

interface JoinedFigures {
  readonly figures: string
  readonly resolvesAfter?: number
}

export function joinSuspensions(
  run: readonly FiguresRead[],
): readonly (JoinedFigures | 'resolved' | 'unreadable')[] {
  const open: { readonly entry: number; readonly row: number }[] = []
  const resolved = new Map<string, { readonly resolution: FigureRow; readonly after: number }>()
  const own = run.map(({ at, rows }, entry) => {
    const kept = rows.filter((row) => {
      const start = row.extend === 'stop' ? open.shift() : undefined
      if (!start) return isWritten(row)
      if (isWritten(row))
        resolved.set(`${start.entry} ${start.row}`, {
          resolution: row,
          after: at - (run[start.entry]?.at ?? at),
        })
      return false
    })
    kept.forEach(({ extend }, row) => {
      if (extend === 'start') open.push({ entry, row })
    })
    return kept
  })
  return own.map((rows, entry) => {
    if (rows.length === 0) return 'resolved'
    const met = rows.map((_, row) => resolved.get(`${entry} ${row}`))
    const figures = bassFiguresText(
      rows.map((figure, row) => {
        const resolution = met[row]?.resolution
        return resolution ? { ...figure, resolution } : figure
      }),
    )
    if (!parseBassFigures(figures)) return 'unreadable'
    const resolvesAfter = met.find((each) => each !== undefined)?.after
    return { figures, ...(resolvesAfter === undefined ? {} : { resolvesAfter }) }
  })
}

const SIGN_MSCX: readonly (FigureSign | null)[] = [null, 'bb', 'b', 'n', '#', '##', '+', '+', '+']
const NO_BRACKETS = { b0: 0, b1: 0, b2: 0, b3: 0, b4: 0 }

const CONTINUED = 2

export const figuredBassMscx = (rows: readonly FigureRow[], ticks: string): string =>
  tag(
    'FiguredBass',
    {},
    text('ticks', ticks),
    ...rows.map(({ before, number, after, bracketed, extend }) =>
      tag(
        'FiguredBassItem',
        {},
        tag('brackets', bracketed ? { ...NO_BRACKETS, b0: 1, b3: 2 } : NO_BRACKETS),
        before ? text('prefix', SIGN_MSCX.indexOf(before)) : '',
        number ? text('digit', number) : '',
        after ? text('suffix', SIGN_MSCX.indexOf(after)) : '',
        extend === 'start' ? text('continuationLine', CONTINUED) : '',
      ),
    ),
  )

function rowsOfMscx(element: XmlElement): FigureRow[] {
  const items = childrenOf(element, 'FiguredBassItem')
  if (items.length === 0) return figureRows((textAt(element, 'text') ?? '').trim())
  return items.map((item) => {
    const sign = (name: string) => SIGN_MSCX[numberAt(item, name) ?? 0]
    const [before, after] = [sign('prefix'), sign('suffix')]
    const number = textAt(item, 'digit')?.trim()
    const brackets = childrenOf(item, 'brackets').flatMap(({ attrs }) => Object.values(attrs))
    return {
      ...(before ? { before } : {}),
      ...(number ? { number } : {}),
      ...(after ? { after } : {}),
      ...(brackets.some((each) => Number(each) > 0) ? { bracketed: true as const } : {}),
      ...(numberAt(item, 'continuationLine') === CONTINUED ? { extend: 'start' as const } : {}),
    }
  })
}

export const readFiguredBassMscx = (
  element: XmlElement,
  before: readonly FigureRow[],
): FigureRow[] =>
  rowsOfMscx(element).map((row, at) =>
    before[at]?.extend === 'start' && row.extend === undefined && isWritten(row)
      ? { ...row, extend: 'stop' }
      : row,
  )

function figuredBassXml(rows: readonly FigureRow[], duration: number | undefined): string {
  const written = rows.filter(isWritten)
  if (written.length === 0) return ''
  return tag(
    'figured-bass',
    { parentheses: written.every((figure) => figure.bracketed) ? 'yes' : undefined },
    ...rows.map(({ before, number, after, extend }) =>
      tag(
        'figure',
        {},
        before ? text('prefix', SIGN_XML[before]) : '',
        number ? text('figure-number', number) : '',
        after ? text('suffix', SIGN_XML[after]) : '',
        extend ? tag('extend', { type: extend }) : '',
      ),
    ),
    duration === undefined ? '' : text('duration', duration),
  )
}

export const unreadSigns = (element: XmlElement): number =>
  childrenOf(element, 'figure')
    .flatMap((figure) => [textAt(figure, 'prefix'), textAt(figure, 'suffix')])
    .filter((sign) => sign && !SIGN_READ.has(sign)).length

export function readFiguredBass(element: XmlElement): FigureRow[] {
  const bracketed = element.attrs.parentheses === 'yes'
  return childrenOf(element, 'figure').map((figure): FigureRow => {
    const before = SIGN_READ.get(textAt(figure, 'prefix') ?? '')
    const number = textAt(figure, 'figure-number')?.trim()
    const after = SIGN_READ.get(textAt(figure, 'suffix') ?? '')
    const type = childOf(figure, 'extend')?.attrs.type
    const extend = type === 'start' || type === 'stop' ? type : undefined
    return {
      ...(before ? { before } : {}),
      ...(number ? { number } : {}),
      ...(after ? { after } : {}),
      ...(bracketed ? { bracketed: true as const } : {}),
      ...(extend ? { extend } : {}),
    }
  })
}
