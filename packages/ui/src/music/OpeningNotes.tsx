import type { Accidental } from '@piano/music'
import { cn } from '../lib/cn'
import type { SmuflName } from './smufl'
import { SmuflPath, SmuflRun } from './smufl/SmuflSign'

export interface OpeningOnset {
  readonly heads: readonly { readonly step: number; readonly accidental: Accidental }[]
  readonly quarters: number
  readonly bar: number
  readonly beam: number
}

export interface Opening {
  readonly clef: 'treble' | 'bass'
  readonly onsets: readonly OpeningOnset[]
}

const SPACE = 10
const STEP = SPACE / 2
const STAFF_LINES = [-2, -1, 0, 1, 2].map((line) => line * SPACE)
const LINES_REACH = 4000
const HEAD = { rx: 6.4, ry: 4.7, turn: -20 }
const STEM = 32
const STEM_WIDTH = 1.6
const EDGE = 14
const CLEF_ROOM = 38
const BAR_ROOM = 14
const ACCIDENTAL_ROOM = 11

const CLEFS = {
  treble: { name: 'gClef', y: SPACE },
  bass: { name: 'fClef', y: -SPACE },
} as const satisfies Record<Opening['clef'], { name: SmuflName; y: number }>

const ACCIDENTALS: Readonly<Record<Accidental, readonly SmuflName[]>> = {
  [-3]: ['accidentalDoubleFlat', 'accidentalFlat'],
  [-2]: ['accidentalDoubleFlat'],
  [-1]: ['accidentalFlat'],
  0: [],
  1: ['accidentalSharp'],
  2: ['accidentalDoubleSharp'],
  3: ['accidentalDoubleSharp', 'accidentalSharp'],
}

const roomAfter = (quarters: number) =>
  quarters >= 4 ? 44 : quarters >= 2 ? 36 : quarters >= 1 ? 28 : 23

interface PlacedOnset extends OpeningOnset {
  readonly x: number
  readonly low: number
  readonly high: number
  readonly barLine: number | null
}

interface Stem {
  readonly x: number
  readonly from: number
  readonly to: number
}

interface StemGroup {
  readonly up: boolean
  readonly beamed: boolean
  readonly flagged: boolean
  readonly stems: readonly Stem[]
}

const signed = ({ heads }: OpeningOnset) =>
  heads.filter(({ accidental }) => accidental !== 0).toSorted((a, b) => b.step - a.step)

function placed(onsets: readonly OpeningOnset[], from: number, widest: number) {
  let x = from
  const row = onsets.map((onset, at): PlacedOnset => {
    const before = onsets[at - 1]
    const barLine = before !== undefined && before.bar !== onset.bar ? x - 4 : null
    if (barLine !== null) x += BAR_ROOM
    x += Math.min(2, signed(onset).length) * ACCIDENTAL_ROOM
    const steps = onset.heads.map(({ step }) => step)
    const here = { ...onset, x, barLine, low: Math.min(...steps), high: Math.max(...steps) }
    x += roomAfter(onset.quarters)
    return here
  })
  const fitting = row.filter((onset, at) => at === 0 || onset.x + EDGE <= widest)
  const last = fitting.at(-1)
  return { row: fitting, width: last ? last.x + EDGE : widest }
}

function stemGroups(row: readonly PlacedOnset[]): StemGroup[] {
  const groups: PlacedOnset[][] = []
  for (const onset of row) {
    if (onset.quarters >= 4) continue
    const group = groups.at(-1)
    const last = group?.at(-1)
    const joins =
      last !== undefined &&
      last.quarters < 1 &&
      onset.quarters < 1 &&
      last.beam === onset.beam &&
      last.bar === onset.bar
    if (group && joins) group.push(onset)
    else groups.push([onset])
  }
  return groups.map((group) => {
    const lowest = Math.min(...group.map(({ low }) => low))
    const highest = Math.max(...group.map(({ high }) => high))
    const up = lowest + highest < 0
    const side = up ? 1 : -1
    const beam = up ? -highest * STEP - STEM : -lowest * STEP + STEM
    return {
      up,
      beamed: group.length > 1,
      flagged: group.length === 1 && group.some(({ quarters }) => quarters < 1),
      stems: group.map(({ x, low, high }) => ({
        x: x + side * (HEAD.rx - STEM_WIDTH / 2),
        from: -(up ? low : high) * STEP - side * 1.5,
        to: beam,
      })),
    }
  })
}

function Head({ x, step, open }: { x: number; step: number; open: boolean }) {
  const y = -step * STEP
  return (
    <ellipse
      cx={x}
      cy={y}
      rx={open ? HEAD.rx - 1.1 : HEAD.rx}
      ry={open ? HEAD.ry - 1.1 : HEAD.ry}
      transform={`rotate(${HEAD.turn} ${x} ${y})`}
      className={open ? 'fill-none stroke-current' : 'fill-current'}
      strokeWidth={open ? 2.2 : undefined}
    />
  )
}

function ledgerSteps({ low, high }: PlacedOnset): number[] {
  const steps: number[] = []
  for (let step = -6; step >= low; step -= 2) steps.push(step)
  for (let step = 6; step <= high; step += 2) steps.push(step)
  return steps
}

function Onset({ onset }: { onset: PlacedOnset }) {
  const { x, heads, quarters } = onset
  return (
    <g>
      {onset.barLine !== null ? (
        <path
          d={`M${onset.barLine} ${-2 * SPACE}V${2 * SPACE}`}
          strokeWidth={1.4}
          className="stroke-current opacity-60"
        />
      ) : null}
      {ledgerSteps(onset).map((step) => (
        <path
          key={step}
          d={`M${x - 10} ${-step * STEP}H${x + 10}`}
          strokeWidth={1.4}
          className="stroke-current"
        />
      ))}
      {heads.map(({ step, accidental }) => (
        <Head key={`${step}-${accidental}`} x={x} step={step} open={quarters >= 2} />
      ))}
      {signed(onset).map(({ step, accidental }, at) => (
        <SmuflRun
          key={step}
          names={ACCIDENTALS[accidental]}
          x={x - 14 - (at % 2) * ACCIDENTAL_ROOM}
          y={-step * STEP}
          space={SPACE}
        />
      ))}
    </g>
  )
}

function Stems({ group: { up, beamed, flagged, stems } }: { group: StemGroup }) {
  const first = stems[0]
  const last = stems.at(-1)
  if (!first || !last) return null
  const inward = up ? 1 : -1
  return (
    <g className="stroke-current" strokeWidth={STEM_WIDTH} fill="none">
      {stems.map(({ x, from, to }) => (
        <path key={x} d={`M${x} ${from}V${to}`} />
      ))}
      {beamed ? (
        <path
          d={`M${first.x - STEM_WIDTH / 2} ${first.to + inward * 2}H${last.x + STEM_WIDTH / 2}`}
          strokeWidth={5}
        />
      ) : null}
      {flagged ? (
        <path
          d={`M${first.x} ${first.to}q1 ${inward * 8} 7 ${inward * 11}t0 ${inward * 11}`}
          strokeWidth={2.4}
        />
      ) : null}
    </g>
  )
}

export function OpeningNotes({
  opening: { clef, onsets },
  spaces,
  withClef = false,
  className,
}: {
  opening: Opening
  spaces: number
  withClef?: boolean
  className?: string
}) {
  const start = EDGE + (withClef ? CLEF_ROOM : 0)
  const { row, width } = placed(onsets, start, spaces * SPACE)
  const groups = stemGroups(row)
  const reaches = [
    ...(withClef ? [-2 * SPACE - 14, 2 * SPACE + 12] : [-2 * SPACE - 4, 2 * SPACE + 4]),
    ...row.flatMap(({ low, high }) => [-high * STEP - 8, -low * STEP + 8]),
    ...row.flatMap((onset) => signed(onset).map(({ step }) => -step * STEP - 2 * SPACE)),
    ...groups.flatMap(({ stems }) => stems.map(({ to }) => to)),
  ]
  const top = Math.min(...reaches)
  const height = Math.max(...reaches) - top
  const sign = CLEFS[clef]
  return (
    <svg
      aria-hidden
      data-slot="opening-notes"
      viewBox={`0 ${top} ${width} ${height}`}
      className={cn('size-full overflow-visible', className)}
    >
      <g strokeWidth={1.2} className="stroke-current opacity-45">
        {STAFF_LINES.map((y) => (
          <path key={y} d={`M${-LINES_REACH} ${y}H${LINES_REACH}`} />
        ))}
      </g>
      {withClef ? <SmuflPath name={sign.name} x={EDGE - 6} y={sign.y} space={SPACE} /> : null}
      {row.map((onset) => (
        <Onset key={onset.x} onset={onset} />
      ))}
      {groups.map((group) => (
        <Stems key={group.stems[0]?.x} group={group} />
      ))}
    </svg>
  )
}
