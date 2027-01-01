import { tempoMark, type Meter, type TempoUnit } from './time'

export const PIECE_TEMPO = { min: 5, max: 999 } as const

export const TEMPO_LOOKS = ['mark', 'approx', 'bracketed', 'words', 'hidden'] as const
export type TempoLook = (typeof TEMPO_LOOKS)[number]

export interface TempoFlags {
  readonly approx?: true
  readonly bracketed?: true
  readonly wordOnly?: true
  readonly hidden?: true
}

export type TempoFlag = keyof TempoFlags

const FLAGS: Readonly<Record<TempoLook, TempoFlags>> = {
  mark: {},
  approx: { approx: true },
  bracketed: { bracketed: true },
  words: { wordOnly: true },
  hidden: { hidden: true },
}

export const tempoFlagsOf = (look: TempoLook): TempoFlags => FLAGS[look]

export function tempoLookOf(flags: TempoFlags): TempoLook | null {
  const set = TEMPO_LOOKS.filter((look) =>
    Object.keys(FLAGS[look]).some((flag) => Object.keys(flags).includes(flag)),
  )
  return set.length > 1 ? null : (set[0] ?? 'mark')
}

export const marksRange = (mark: number, to: number | undefined): string =>
  to === undefined ? `${mark}` : `${mark}–${to}`

export const tempoRange = (
  tempo: number,
  to: number | undefined,
  unit: TempoUnit,
  meter: Meter,
): string =>
  marksRange(tempoMark(tempo, unit, meter), to === undefined ? to : tempoMark(to, unit, meter))

export const aroundTempo = ({
  approx,
  bracketed,
}: TempoFlags): { readonly before: string; readonly after: string } => ({
  before: `${bracketed ? '(' : ''}${approx ? 'c. ' : ''}`,
  after: bracketed ? ')' : '',
})
