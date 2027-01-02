const BOLD = '\uE000'
const ITALIC = '\uE001'

export const SIGN_PLACES = { bold: BOLD, italic: ITALIC } as const

const RUN = new RegExp(`[${BOLD}${ITALIC}]+`, 'gu')
const MARK = /^(?:[\p{P}\p{S}]|&#\d+;)$/u
const LETTER = /^[^\s\p{P}$+<=>^`|~]$/u

const asCode = (sign: string): string => `&#${sign.codePointAt(0) ?? 0};`

interface Run {
  readonly signs: string
  readonly opens: boolean
  readonly closes: boolean
}

function runsIn(written: string): Run[] {
  const open = new Set<string>()
  return [...written.matchAll(RUN)].map(([signs]) => {
    const closed = [...signs].map((sign) => {
      const closing = open.delete(sign)
      if (!closing) open.add(sign)
      return closing
    })
    return { signs, opens: closed.includes(false), closes: closed.includes(true) }
  })
}

const mirrored = (signs: string): string => [...signs].reverse().join('')

const standsAlone = ({ signs, opens, closes }: Run, at: number, runs: readonly Run[]): boolean =>
  signs.length === 1 ||
  (opens !== closes && runs[opens ? at + 1 : at - 1]?.signs === mirrored(signs))

export function withMarkdownSigns(written: string): string {
  const runs = runsIn(written)
  const italic = runs.every(standsAlone) ? '*' : '_'
  const pieces = written.split(RUN).map((text) => [...text])
  const needsCode = (run: Run, letter: string, beside: string): boolean =>
    LETTER.test(letter) && (MARK.test(beside) || (italic === '_' && run.signs.includes(ITALIC)))
  const ends = (at: number) => ({
    last: pieces[at]?.at(-1) ?? '',
    first: pieces[at + 1]?.[0] ?? '',
  })
  for (const [at, run] of [...runs.entries()].reverse()) {
    const { last, first } = ends(at)
    if (run.opens && needsCode(run, last, first)) pieces[at]?.splice(-1, 1, asCode(last))
  }
  for (const [at, run] of runs.entries()) {
    const { last, first } = ends(at)
    if (run.closes && needsCode(run, first, last)) pieces[at + 1]?.splice(0, 1, asCode(first))
  }
  return pieces
    .map((piece, at) => piece.join('') + (runs[at]?.signs ?? ''))
    .join('')
    .replaceAll(BOLD, '**')
    .replaceAll(ITALIC, italic)
    .replaceAll('![', '\\![')
}
