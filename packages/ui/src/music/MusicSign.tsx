import type { ReactNode } from 'react'
import {
  CLEF_FORMS,
  keySignature,
  UNIT_DOT,
  unitNote,
  type Clef,
  type Key,
  type MeterSymbol,
  type TempoUnit,
  type TimeSignature,
} from '@piano/music'
import { SMUFL, type SmuflName } from './smufl'
import { clefSmufl } from './smufl/clef'
import { figures, UNITS_PER_SPACE } from './smufl/run'
import { SmuflPath, SmuflRun, TimeSignatureSign } from './smufl/SmuflSign'
import { SHORT_STAFF_SPACE, ShortStaff, SIGNATURE_STEP, SignatureGlyphs } from './short-staff'

const OCTAVE_LINES = {
  '8va': 'ottavaAlta',
  '8vb': 'ottavaBassaVb',
  '15ma': 'quindicesimaAlta',
  '15mb': 'quindicesimaBassaMb',
  '22ma': 'ventiduesimaAlta',
  '22mb': 'ventiduesimaBassaMb',
} as const satisfies Readonly<Record<string, SmuflName>>

type SizedSign =
  | SmuflName
  | readonly SmuflName[]
  | { readonly time: TimeSignature; readonly symbol?: MeterSymbol | null }
  | { readonly note: TempoUnit }

type DrawnSign =
  | { readonly tuplet: number; readonly of?: number | undefined }
  | { readonly octave: keyof typeof OCTAVE_LINES }
  | { readonly key: Key }
  | { readonly clef: Clef }

type MusicSignProps = { label?: string } & (
  | { sign: SizedSign; em?: number; cell?: number }
  | { sign: DrawnSign; em?: undefined; cell?: undefined }
)

const EM = 22
const CELL = 44

const spoken = (label: string | undefined) =>
  label === undefined ? { 'aria-hidden': true } : { role: 'img', 'aria-label': label }

function Cell({
  size = CELL,
  slot,
  label,
  children,
}: {
  size?: number
  slot?: string
  label: string | undefined
  children: ReactNode
}) {
  return (
    <svg
      {...spoken(label)}
      data-slot={slot}
      viewBox={`0 0 ${size} ${size}`}
      width={`${size / 16}rem`}
      height={`${size / 16}rem`}
      className="size-full max-h-11 max-w-11 shrink-0 overflow-visible"
    >
      {children}
    </svg>
  )
}

function Glyphs({
  names,
  em,
  cell,
  label,
}: {
  names: readonly SmuflName[]
  em: number
  cell: number
  label: string | undefined
}) {
  const space = em / 4
  const foot = Math.min(...names.map((name) => SMUFL[name].box[1]))
  const top = Math.max(...names.map((name) => SMUFL[name].box[3]))
  const baseline = cell / 2 + ((top + foot) / 2) * (space / UNITS_PER_SPACE)
  return (
    <Cell size={cell} slot="smufl-glyph" label={label}>
      <SmuflRun names={names} x={cell / 2} y={baseline} space={space} />
    </Cell>
  )
}

function Tuplet({
  num,
  of,
  label,
}: {
  num: number
  of: number | undefined
  label: string | undefined
}) {
  const names: SmuflName[] = [
    ...figures(num, 'tuplet'),
    ...(of ? (['tupletColon', ...figures(of, 'tuplet')] as const) : []),
  ]
  const left = names.length > 1 ? 3 : 8
  const right = CELL - left
  return (
    <Cell slot="smufl-glyph" label={label}>
      <path
        d={`M${left} 26 V19 H${left + 7} M${right - 7} 19 H${right} V26`}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
      <SmuflRun names={names} x={CELL / 2} y={27} space={5.5} />
    </Cell>
  )
}

function OctaveLine({
  line,
  label,
}: {
  line: keyof typeof OCTAVE_LINES
  label: string | undefined
}) {
  const over = line.endsWith('a')
  return (
    <Cell size={24} label={label}>
      <SmuflPath name={OCTAVE_LINES[line]} x={2} y={over ? 10 : 20} space={3.2} />
      <path
        d={over ? 'M4 15 H20 V19' : 'M4 6 H20 V2'}
        fill="none"
        stroke="currentColor"
        strokeDasharray="2 2"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </Cell>
  )
}

const KEY_WIDTH = 60
const KEY_TOP = 10

function KeySignatureOnStaff({ of, label }: { of: Key; label: string | undefined }) {
  const count = of.open ? 0 : keySignature(of)
  const x = KEY_WIDTH / 2 - (Math.abs(count) * SIGNATURE_STEP) / 2 + 0.6
  return (
    <ShortStaff
      width={KEY_WIDTH}
      height={38}
      top={KEY_TOP}
      label={label}
      className="h-9 w-full max-w-15"
    >
      <SignatureGlyphs count={count} x={x} top={KEY_TOP} />
    </ShortStaff>
  )
}

const CLEF_WIDTH = 40
const CLEF_TOP = 14
const UNSEEN = 0.3

function ClefOnStaff({ clef, label }: { clef: Clef; label: string | undefined }) {
  const name = clefSmufl(clef)
  const [left, , right] = SMUFL[name].box
  const half = ((left + right) / 2) * (SHORT_STAFF_SPACE / UNITS_PER_SPACE)
  return (
    <ShortStaff
      width={CLEF_WIDTH}
      height={56}
      top={CLEF_TOP}
      label={label}
      className="h-12 w-full max-w-12"
    >
      <g opacity={CLEF_FORMS[clef].hidden ? UNSEEN : 1}>
        <SmuflPath
          name={name}
          x={CLEF_WIDTH / 2 - half}
          y={CLEF_TOP + (5 - CLEF_FORMS[clef].line) * SHORT_STAFF_SPACE}
          space={SHORT_STAFF_SPACE}
        />
      </g>
    </ShortStaff>
  )
}

function NoteInText({
  unit,
  em,
  label,
}: {
  unit: TempoUnit
  em: number | undefined
  label: string | undefined
}) {
  const [note, dot] = unitNote(unit).split(UNIT_DOT)
  return (
    <span
      data-slot="unit-note"
      {...(label === undefined ? {} : spoken(label))}
      className="font-music"
      style={{ lineHeight: 1, ...(em === undefined ? {} : { fontSize: `${em / 16}rem` }) }}
    >
      {note}
      {dot === undefined ? null : (
        <svg
          aria-hidden
          viewBox="0 0 2 2"
          className="ml-[0.06em] inline-block size-[0.15em] -translate-y-[0.05em] align-baseline"
        >
          <circle cx="1" cy="1" r="1" fill="currentColor" />
        </svg>
      )}
    </span>
  )
}

const OFF_STAFF_GAP = 0.4

export function MusicSign({ sign, em, cell = CELL, label }: MusicSignProps) {
  if (typeof sign === 'string')
    return <Glyphs names={[sign]} em={em ?? EM} cell={cell} label={label} />
  if ('length' in sign) return <Glyphs names={sign} em={em ?? EM} cell={cell} label={label} />
  if ('tuplet' in sign) return <Tuplet num={sign.tuplet} of={sign.of} label={label} />
  if ('octave' in sign) return <OctaveLine line={sign.octave} label={label} />
  if ('key' in sign) return <KeySignatureOnStaff of={sign.key} label={label} />
  if ('clef' in sign) return <ClefOnStaff clef={sign.clef} label={label} />
  if ('note' in sign) return <NoteInText unit={sign.note} em={em} label={label} />
  const space = (em ?? EM) / 4
  return (
    <Cell size={cell} label={label}>
      <TimeSignatureSign
        count={sign.time.count}
        unit={sign.time.unit}
        symbol={sign.symbol ?? null}
        x={cell / 2}
        y={cell / 2}
        space={space}
        gap={space * OFF_STAFF_GAP}
      />
    </Cell>
  )
}
