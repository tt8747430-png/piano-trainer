import {
  bassFiguresText,
  parseBassFigures,
  type BassFigure,
  type FigureSign,
  type Tick,
} from '@piano/music'
import type { ScoreEvent } from '@piano/music/notation'
import { childrenOf, tag, text, textAt, type XmlElement } from './xml'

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

interface FiguresUnder {
  readonly tick: Tick
  readonly figures: string
}

export function figuredBassUnder(event: ScoreEvent, length: number): string[] {
  const written = [
    { tick: event.tick, marks: event.marks },
    ...(event.kind === 'notes' ? (event.within ?? []) : []),
  ].flatMap(({ tick, marks }): FiguresUnder[] =>
    marks?.figures ? [{ tick, figures: marks.figures }] : [],
  )
  const [first] = written
  if (!first) return []
  const wait = first.tick - event.tick
  const change = wait > 0 || written.length > 1
  return [
    wait > 0
      ? tag('figured-bass', { 'print-object': 'no' }, tag('figure', {}), text('duration', wait))
      : '',
    ...written.map(({ tick, figures }, at) => {
      const until = written[at + 1]?.tick ?? event.tick + length
      return figuredBassXml(figures, change ? until - tick : undefined)
    }),
  ]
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
