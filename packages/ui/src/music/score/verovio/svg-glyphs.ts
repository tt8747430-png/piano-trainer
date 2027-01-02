import type { Extent } from '../layout'

export const numbers = (text: string | null) => (text?.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number)

export const HEAD_SPACES = 1.18

const GLYPHS: Readonly<Record<string, readonly [number, number, number, number]>> = {
  E0A0: [0, -0.5, 2.5, 0.5],
  E0A2: [0, -0.5, 1.688, 0.5],
  E0A3: [0, -0.5, HEAD_SPACES, 0.5],
  E0A4: [0, -0.5, HEAD_SPACES, 0.5],
  E260: [0, -0.7, 0.904, 1.756],
  E261: [0, -1.34, 0.672, 1.364],
  E262: [0, -1.392, 0.996, 1.4],
  E263: [0, -0.5, 0.988, 0.508],
  E264: [0, -0.7, 1.644, 1.756],
  E4E3: [0, -0.5, 1.128, 0.04],
  E4E4: [0, -0.04, 1.128, 0.5],
  E4E5: [0, -1.5, 1.08, 1.5],
  E4E6: [0, -1, 0.988, 0.75],
  E4E7: [0, -2, 1.28, 0.75],
  E4E8: [0, -2, 1.46, 1.75],
  E050: [0, -2.632, 2.684, 4.392],
  E062: [-0.02, -2.54, 2.736, 1.048],
  E07A: [0, -2.104, 2.144, 3.52],
  E07C: [-0.016, -2.032, 2.188, 0.838],
  E520: [-0.356, -0.568, 1.464, 1.096],
  E521: [-0.08, -0.04, 1.784, 1.096],
  E522: [-0.564, -0.608, 1.456, 1.776],
  E529: [-0.408, -0.568, 5.672, 1.096],
  E52A: [-0.368, -0.568, 4.292, 1.096],
  E52B: [-0.328, -0.568, 2.912, 1.096],
  E52C: [-0.08, -0.568, 3.3, 1.096],
  E52D: [-0.08, -0.608, 3.272, 1.776],
  E52F: [-0.54, -0.608, 2.44, 1.776],
  E530: [-0.62, -0.608, 3.32, 1.776],
  E531: [-0.62, -0.608, 4.28, 1.776],
  E534: [-0.564, -0.608, 2.476, 1.776],
  E535: [-0.564, -0.608, 1.988, 1.776],
  E536: [0, -0.608, 2.416, 1.776],
  E537: [0, -0.608, 3.38, 1.776],
  E538: [0, -0.608, 4.796, 1.776],
  E539: [0, -0.608, 2.932, 1.776],
  E53A: [0, -0.608, 4.304, 1.776],
  E53B: [0, -0.608, 3.856, 1.776],
  E53C: [-0.08, -0.608, 2.5, 1.776],
  E53D: [-0.08, -0.608, 2.976, 1.776],
  EAA9: [-0.132, 0, 1.168, 0.476],
  EAAA: [-0.132, 0, 1.168, 0.476],
}
const TIME_DIGIT = [0.08, -1, 1.76, 1] as const
const ANY = GLYPHS.E0A4 ?? [0, -0.5, HEAD_SPACES, 0.5]
export const FULL = 0.72

export const glyphHref = (use: Element): string => use.getAttribute('href') ?? ''

export const glyphCode = (use: Element): string => glyphHref(use).slice(1, 5)

const SPACE_UNITS = 250

export function glyphBox(use: Element | null | undefined): Extent | null {
  if (!use) return null
  const [x = 0, y = 0, scale = FULL] = numbers(use.getAttribute('transform'))
  const name = glyphCode(use)
  const [left, foot, right, top] = GLYPHS[name] ?? (name.startsWith('E08') ? TIME_DIGIT : ANY)
  const k = SPACE_UNITS * scale
  return { left: x + left * k, right: x + right * k, top: y - top * k, bottom: y - foot * k }
}

const SPACES_IN_EM = 4

const glyphOf = (sign: string) =>
  GLYPHS[sign.codePointAt(0)?.toString(16).toUpperCase() ?? ''] ?? ANY

export const isSign = (run: Element): boolean => /[\uE000-\uF8FF]/.test(run.textContent)

export const signsWidth = (signs: string, size: number): number =>
  [...signs].reduce((width, sign) => width + (glyphOf(sign)[2] * size) / SPACES_IN_EM, 0)

export function signsHeight(signs: string, size: number) {
  const glyphs = [...signs].map(glyphOf)
  const em = size / SPACES_IN_EM
  return {
    above: Math.max(0, ...glyphs.map(([, , , top]) => top * em)),
    below: Math.max(0, ...glyphs.map(([, foot]) => -foot * em)),
  }
}

export const union = (boxes: readonly (Extent | null)[]): Extent | null =>
  boxes.reduce<Extent | null>(
    (all, box) =>
      !box
        ? all
        : !all
          ? box
          : {
              left: Math.min(all.left, box.left),
              right: Math.max(all.right, box.right),
              top: Math.min(all.top, box.top),
              bottom: Math.max(all.bottom, box.bottom),
            },
    null,
  )

const CHAR = 0.6
const ASCENT = 0.75
const DESCENT = 0.25

export const runsOf = (text: Element): Element[] =>
  [...text.querySelectorAll('tspan[font-size]')].filter(
    (run) => !run.querySelector('tspan[font-size]'),
  )

export const sizeOf = (run: Element | null | undefined): number =>
  numbers(run?.getAttribute('font-size') ?? null)[0] ?? 0

export function saidIn(runs: readonly Element[]): readonly { run: Element; said: string }[] {
  return runs.map((run, at) => {
    const said = run.textContent.replace(/\s+/g, ' ')
    const from = at === 0 ? said.trimStart() : said
    return { run, said: at === runs.length - 1 ? from.trimEnd() : from }
  })
}

export const signRunWidth = (run: Element): number => {
  const signs = run.textContent.trim()
  const [spacing = 0] = numbers(run.getAttribute('letter-spacing'))
  return signsWidth(signs, sizeOf(run)) + [...signs].length * spacing
}

export function textBox(text: Element | null | undefined, from: 'start' | 'end'): Extent | null {
  const [x] = numbers(text?.getAttribute('x') ?? null)
  const [y] = numbers(text?.getAttribute('y') ?? null)
  if (!text || x === undefined || y === undefined) return null
  const runs = saidIn(runsOf(text))
  const size = Math.max(0, ...runs.map(({ run }) => sizeOf(run)))
  const width = runs.reduce(
    (sum, { run, said }) =>
      sum + (isSign(run) ? signRunWidth(run) : said.length * CHAR * sizeOf(run)),
    0,
  )
  if (width === 0) return null
  const left = from === 'start' ? x : x - width
  return { left, right: left + width, top: y - ASCENT * size, bottom: y + DESCENT * size }
}
