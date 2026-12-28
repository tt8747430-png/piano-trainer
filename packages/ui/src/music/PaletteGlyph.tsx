import { SmuflGlyph, SmuflPath, SmuflRun } from './smufl/SmuflSign'
import { figures } from './smufl/run'
import type { SmuflName } from './smufl/smufl'

export function PaletteGlyph({
  smufl,
  em,
}: {
  smufl: SmuflName | readonly SmuflName[]
  em?: number
}) {
  return <SmuflGlyph names={typeof smufl === 'string' ? [smufl] : smufl} em={em} />
}

export function TupletGlyph({ num, of }: { num: number; of?: number | undefined }) {
  const names: SmuflName[] = [
    ...figures(num, 'tuplet'),
    ...(of ? (['tupletColon', ...figures(of, 'tuplet')] as const) : []),
  ]
  const space = 5.5
  const width = 44
  const baseline = 27
  return (
    <svg
      aria-hidden
      data-slot="smufl-glyph"
      viewBox={`0 0 ${width} 44`}
      className="size-full max-h-11 max-w-11"
    >
      <path
        d="M8 26 V19 H15 M29 19 H36 V26"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
      <SmuflRun names={names} x={width / 2} y={baseline} space={space} />
    </svg>
  )
}

const OCTAVE_MARKS = {
  '8va': 'ottavaAlta',
  '8vb': 'ottavaBassaVb',
  '15ma': 'quindicesimaAlta',
  '15mb': 'quindicesimaBassaMb',
  '22ma': 'ventiduesimaAlta',
  '22mb': 'ventiduesimaBassaMb',
} as const satisfies Readonly<Record<string, SmuflName>>

const OCTAVE_SPACE = 3.2

export function OctaveLineGlyph({ line }: { line: keyof typeof OCTAVE_MARKS }) {
  const over = line.endsWith('a')
  return (
    <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" className="size-full">
      <SmuflPath name={OCTAVE_MARKS[line]} x={2} y={over ? 10 : 20} space={OCTAVE_SPACE} />
      <path
        d={over ? 'M4 15 H20 V19' : 'M4 6 H20 V2'}
        strokeDasharray="2 2"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  )
}

export function KeySignGlyph() {
  const space = 5
  return (
    <svg aria-hidden viewBox="0 0 44 44" className="size-full max-h-11 max-w-11">
      <SmuflPath name="accidentalSharp" x={14} y={26} space={space} />
      <SmuflPath name="accidentalSharp" x={14 + 1.6 * space} y={26 - space * 1.5} space={space} />
    </svg>
  )
}
