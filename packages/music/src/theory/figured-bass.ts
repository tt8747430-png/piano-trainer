const SIGNS = ['##', 'bb', '#', 'b', 'n', '+'] as const
export type FigureSign = (typeof SIGNS)[number]

export interface BassFigure {
  readonly before?: FigureSign
  readonly number?: string
  readonly after?: FigureSign
  readonly bracketed?: true
}

const FIGURE =
  /^(?<opens>\()?(?<before>##|bb|[#bn+])?(?<number>\d{1,2}(?:-\d{1,2})?)?(?<after>##|bb|[#bn+])?(?<closes>\))?$/
const PRINTED: Readonly<Record<string, string>> = { '#': '♯', b: '♭', n: '♮' }
const PLAIN: Readonly<Record<string, string>> = { '♯': '#', '♭': 'b', '♮': 'n' }

const signOf = (text: string | undefined) => SIGNS.find((each) => each === text)

const figureTexts = (text: string): readonly string[] => text.split(/[\s,/]+/).filter(Boolean)

export const printedFigures = (text: string): readonly string[] =>
  figureTexts(text).map((figure) => figure.replace(/[#bn]/g, (sign) => PRINTED[sign] ?? sign))

function bassFigure(text: string): BassFigure | null {
  const found = FIGURE.exec(text.replace(/[♯♭♮]/g, (sign) => PLAIN[sign] ?? sign))?.groups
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

export function parseBassFigures(text: string): readonly BassFigure[] | null {
  const read = figureTexts(text).map(bassFigure)
  const figures = read.flatMap((figure) => figure ?? [])
  return figures.length > 0 && figures.length === read.length ? figures : null
}

export const bassFiguresText = (figures: readonly BassFigure[]): string =>
  figures
    .map(({ before = '', number = '', after = '', bracketed }) => {
      const figure = `${before}${number}${after}`
      return bracketed ? `(${figure})` : figure
    })
    .join(' ')
