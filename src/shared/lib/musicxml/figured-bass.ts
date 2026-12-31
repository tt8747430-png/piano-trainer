import { bassFiguresText, parseBassFigures, type BassFigure, type FigureSign } from '@piano/music'
import type { ScoreEvent } from '@piano/music/notation'
import { childrenOf, numberAt, tag, text, textAt, type XmlElement } from './xml'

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
])

interface FigureChange {
  readonly after: number
  readonly figures: string
}

export function figuredBassRun(changes: readonly FigureChange[], length: number): string {
  const [first] = changes
  if (!first) return ''
  const timed = first.after > 0 || changes.length > 1
  const wait =
    first.after > 0
      ? tag(
          'figured-bass',
          { 'print-object': 'no' },
          tag('figure', {}),
          text('duration', first.after),
        )
      : ''
  const shown = changes.map(({ after, figures }, at) =>
    figuredBassXml(figures, timed ? (changes[at + 1]?.after ?? length) - after : undefined),
  )
  return wait + shown.join('')
}

export const figuredBassUnder = (event: ScoreEvent, length: number): string =>
  figuredBassRun(
    [
      { tick: event.tick, marks: event.marks },
      ...(event.kind === 'notes' ? (event.within ?? []) : []),
    ].flatMap(({ tick, marks }) =>
      marks?.figures ? [{ after: tick - event.tick, figures: marks.figures }] : [],
    ),
    length,
  )

const SIGN_MSCX: readonly (FigureSign | null)[] = [null, 'bb', 'b', 'n', '#', '##', '+', '+', '+']
const NO_BRACKETS = { b0: 0, b1: 0, b2: 0, b3: 0, b4: 0 }

export function figuredBassMscx(written: string, ticks: string): string {
  const figures = parseBassFigures(written) ?? []
  const digits = figures.every(({ number }) => number === undefined || /^\d+$/.test(number))
  return tag(
    'FiguredBass',
    {},
    text('ticks', ticks),
    ...(digits
      ? figures.map(({ before, number, after, bracketed }) =>
          tag(
            'FiguredBassItem',
            {},
            tag('brackets', bracketed ? { ...NO_BRACKETS, b0: 1, b3: 2 } : NO_BRACKETS),
            before ? text('prefix', SIGN_MSCX.indexOf(before)) : '',
            number ? text('digit', number) : '',
            after ? text('suffix', SIGN_MSCX.indexOf(after)) : '',
          ),
        )
      : [text('text', written.split(' ').join('\n'))]),
  )
}

export function readFiguredBassMscx(element: XmlElement): string | null {
  const items = childrenOf(element, 'FiguredBassItem')
  const figures = items.map((item): BassFigure => {
    const sign = (name: string) => SIGN_MSCX[numberAt(item, name) ?? 0]
    const [before, after] = [sign('prefix'), sign('suffix')]
    const number = textAt(item, 'digit')?.trim()
    const brackets = childrenOf(item, 'brackets').flatMap(({ attrs }) => Object.values(attrs))
    return {
      ...(before ? { before } : {}),
      ...(number ? { number } : {}),
      ...(after ? { after } : {}),
      ...(brackets.some((each) => Number(each) > 0) ? { bracketed: true as const } : {}),
    }
  })
  const written =
    items.length > 0 ? bassFiguresText(figures) : (textAt(element, 'text') ?? '').trim()
  return parseBassFigures(written) ? written.split(/\s+/).join(' ') : null
}

function figuredBassXml(written: string, duration: number | undefined): string {
  const figures = parseBassFigures(written)
  if (!figures) return ''
  return tag(
    'figured-bass',
    { parentheses: figures.every((figure) => figure.bracketed) ? 'yes' : undefined },
    ...figures.map(({ before, number, after }) =>
      tag(
        'figure',
        {},
        before ? text('prefix', SIGN_XML[before]) : '',
        number ? text('figure-number', number) : '',
        after ? text('suffix', SIGN_XML[after]) : '',
      ),
    ),
    duration === undefined ? '' : text('duration', duration),
  )
}

export function readFiguredBass(element: XmlElement): string | null {
  const bracketed = element.attrs.parentheses === 'yes'
  const figures = childrenOf(element, 'figure').map((figure): BassFigure => {
    const before = SIGN_READ.get(textAt(figure, 'prefix') ?? '')
    const number = textAt(figure, 'figure-number')?.trim()
    const after = SIGN_READ.get(textAt(figure, 'suffix') ?? '')
    return {
      ...(before ? { before } : {}),
      ...(number ? { number } : {}),
      ...(after ? { after } : {}),
      ...(bracketed ? { bracketed: true as const } : {}),
    }
  })
  const written = bassFiguresText(figures)
  return parseBassFigures(written) ? written : null
}
