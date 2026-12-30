import { bassFiguresText, parseBassFigures, type BassFigure, type FigureSign } from '@piano/music'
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

export function figuredBassXml(written: string): string {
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
