import { commonDivisor } from './common-divisor'
import { beatIsDotted, TICKS_PER_BEAT, type Meter, type Tick } from './time'

const SIGNS = ['##', 'bb', '#', 'b', 'n', '+'] as const
export type FigureSign = (typeof SIGNS)[number]

export interface PlainFigure {
  readonly before?: FigureSign
  readonly number?: string
  readonly after?: FigureSign
  readonly bracketed?: true
}

interface BassFigure extends PlainFigure {
  readonly resolution?: PlainFigure
}

export interface PrintedFigure {
  readonly figure: string
  readonly resolution?: string
}

interface TypedFigures {
  readonly figures: readonly BassFigure[]
  readonly resolves?: { readonly amount: number; readonly ofNote: boolean }
}

const FIGURE =
  /^(?<opens>\()?(?<before>##|bb|[#bn+])?(?<number>\d{1,2})?(?<after>##|bb|[#bn+])?(?<closes>\))?$/
const RESOLVES_TO = /->|[-_~]/
const TIMING =
  /r=(?:(?<whole>n|note)|(?<amount>\d+(?:\.\d+)?)(?:\/(?<parts>\d+))?(?<share>n)?)\s*$/i
const PRINTED: Readonly<Record<string, string>> = { '#': '♯', b: '♭', n: '♮' }
const PLAIN: Readonly<Record<string, string>> = { '♯': '#', '♭': 'b', '♮': 'n' }

const signOf = (text: string | undefined) => SIGNS.find((each) => each === text)

const figureTexts = (text: string): readonly string[] => text.split(/[\s,/]+/).filter(Boolean)

const printed = (text: string): string => text.replace(/[#bn]/g, (sign) => PRINTED[sign] ?? sign)

function plainFigure(text: string): PlainFigure | null {
  const found = FIGURE.exec(text)?.groups
  if (!found || (found.opens === undefined) !== (found.closes === undefined)) return null
  const before = signOf(found.before)
  const after = signOf(found.after)
  if (!before && !after && !found.number) return null
  return {
    ...(before ? { before } : {}),
    ...(found.number ? { number: found.number } : {}),
    ...(after ? { after } : {}),
    ...(found.opens ? { bracketed: true as const } : {}),
  }
}

function bassFigure(text: string): BassFigure | null {
  const whole = /^\(([^()]+)\)$/.exec(text)?.[1]
  const parts = (whole ?? text)
    .split(RESOLVES_TO)
    .map((part) => plainFigure(whole === undefined ? part : `(${part})`))
  const [figure, resolution, ...more] = parts
  if (!figure || resolution === null || more.length > 0) return null
  return resolution ? { ...figure, resolution } : figure
}

function timingOf(text: string): TypedFigures['resolves'] | null {
  const found = TIMING.exec(text)?.groups
  if (!found) return undefined
  if (found.whole) return { amount: 1, ofNote: true }
  const amount = Number(found.amount) / Number(found.parts ?? 1)
  return Number.isFinite(amount) && amount > 0
    ? { amount, ofNote: found.share !== undefined }
    : null
}

function typedFigures(text: string): TypedFigures | null {
  const plain = text.replace(/[♯♭♮]/g, (sign) => PLAIN[sign] ?? sign)
  const resolves = timingOf(plain)
  const read = figureTexts(plain.replace(TIMING, '')).map(bassFigure)
  const figures = read.flatMap((figure) => figure ?? [])
  if (figures.length === 0 || figures.length < read.length || resolves === null) return null
  if (!resolves) return { figures }
  return figures.some(({ resolution }) => resolution) ? { figures, resolves } : null
}

export const parseBassFigures = (text: string): readonly BassFigure[] | null =>
  typedFigures(text)?.figures ?? null

const signsOf = ({ before, number, after }: PlainFigure): string => [before, number, after].join('')

const figureText = (figure: PlainFigure): string =>
  figure.bracketed ? `(${signsOf(figure)})` : signsOf(figure)

export const bassFiguresText = (figures: readonly BassFigure[]): string =>
  figures
    .map(({ resolution, ...figure }) => {
      if (!resolution) return figureText(figure)
      return figure.bracketed && resolution.bracketed
        ? `(${signsOf(figure)}-${signsOf(resolution)})`
        : `${figureText(figure)}-${figureText(resolution)}`
    })
    .join(' ')

export function printedFigures(text: string): readonly PrintedFigure[] {
  const figures = parseBassFigures(text)
  if (!figures) return figureTexts(text).map((figure) => ({ figure: printed(figure) }))
  return figures.map(({ resolution, ...figure }) => {
    if (!resolution) return { figure: printed(figureText(figure)) }
    const together = figure.bracketed && resolution.bracketed
    return {
      figure: printed(together ? `(${signsOf(figure)}` : figureText(figure)),
      resolution: printed(together ? `${signsOf(resolution)})` : figureText(resolution)),
    }
  })
}

const isDotted = (lasts: Tick, meter: Meter): boolean =>
  Number.isInteger(Math.log2(lasts / (beatIsDotted(meter) ? TICKS_PER_BEAT : 3 * TICKS_PER_BEAT)))

const usualResolution = (lasts: Tick, meter: Meter): Tick =>
  Math.round(isDotted(lasts, meter) ? (lasts * 2) / 3 : lasts / 2)

export function resolutionAfter(text: string, lasts: Tick, meter: Meter): Tick | null {
  const typed = typedFigures(text)
  if (!typed?.figures.some(({ resolution }) => resolution)) return null
  const { resolves } = typed
  return resolves
    ? Math.round(resolves.amount * (resolves.ofNote ? lasts : TICKS_PER_BEAT))
    : usualResolution(lasts, meter)
}

function beatsText(ticks: Tick): string {
  const beats = ticks / TICKS_PER_BEAT
  if (Number.isInteger(beats * 32)) return String(beats)
  const shared = commonDivisor(ticks, TICKS_PER_BEAT)
  return `${ticks / shared}/${TICKS_PER_BEAT / shared}`
}

export function figuresResolving(text: string, after: Tick, lasts: Tick, meter: Meter): string {
  const typed = typedFigures(text)
  const suspended = typed?.figures.some(({ resolution }) => resolution)
  return !suspended || typed?.resolves || after === usualResolution(lasts, meter)
    ? text
    : `${text} r=${beatsText(after)}`
}
