import {
  JAZZ_LOOKS,
  JAZZ_MARKS,
  type Articulation,
  type CurveSide,
  type JazzLook,
  type JazzMark,
} from '@piano/music'
import { childrenOf, tag, text, textAt, type XmlElement } from './xml'

const NAMES: Readonly<Record<JazzLook['move'], string>> = {
  scoop: 'scoop',
  plop: 'plop',
  doit: 'doit',
  fall: 'falloff',
}
const MUSESCORE_MOVES = ['fall', 'doit', 'plop', 'scoop'] as const

const jazzLike = (
  move: string | undefined,
  line: JazzLook['line'],
  length = 'medium',
): JazzMark | undefined => {
  const like = JAZZ_MARKS.filter(
    (mark) => JAZZ_LOOKS[mark].move === move && JAZZ_LOOKS[mark].line === line,
  )
  return (
    like.find((mark) => JAZZ_LOOKS[mark].length === length) ??
    like.find((mark) => JAZZ_LOOKS[mark].length === 'medium')
  )
}

const lineOf = (wavy: boolean, straight: boolean): JazzLook['line'] =>
  wavy ? 'wavy' : straight ? 'straight' : 'curved'

export const jazzOf = (articulation: Articulation): JazzMark | undefined =>
  JAZZ_MARKS.find((mark) => mark === articulation)

export const readJazz = ({ name, attrs }: XmlElement): JazzMark | undefined =>
  jazzLike(
    MUSESCORE_MOVES.find((move) => NAMES[move] === name),
    lineOf(attrs['line-type'] === 'wavy', attrs['line-shape'] === 'straight'),
    attrs['line-length'],
  )

export function jazzXml(mark: JazzMark, placement?: CurveSide): string {
  const { move, line, length } = JAZZ_LOOKS[mark]
  return tag(NAMES[move], {
    placement,
    'line-shape': line === 'straight' ? 'straight' : undefined,
    'line-type': line === 'wavy' ? 'wavy' : undefined,
    'line-length': length === 'medium' ? undefined : length,
  })
}

export const readJazzMscx = (chord: XmlElement): JazzMark[] =>
  [chord, ...childrenOf(chord, 'Note')]
    .flatMap((holder) => childrenOf(holder, 'ChordLine'))
    .flatMap(
      (drawn) =>
        jazzLike(
          MUSESCORE_MOVES[Number(textAt(drawn, 'subtype')) - 1],
          lineOf(textAt(drawn, 'wavy') === '1', textAt(drawn, 'straight') === '1'),
        ) ?? [],
    )

export function jazzMscx(mark: JazzMark): string {
  const { move, line } = JAZZ_LOOKS[mark]
  return tag(
    'ChordLine',
    {},
    text('subtype', MUSESCORE_MOVES.indexOf(move) + 1),
    line === 'curved' ? '' : text('straight', 1),
    line === 'wavy' ? text('wavy', 1) : '',
  )
}
