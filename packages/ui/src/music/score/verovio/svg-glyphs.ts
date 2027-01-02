import type { Extent } from '../layout'

export const numbers = (text: string | null) => (text?.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number)

const GLYPHS: Readonly<Record<string, readonly [number, number, number, number]>> = {
  E0A0: [0, -0.5, 2.5, 0.5],
  E0A2: [0, -0.5, 1.688, 0.5],
  E0A3: [0, -0.5, 1.18, 0.5],
  E0A4: [0, -0.5, 1.18, 0.5],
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
  E522: [-0.564, -0.608, 1.456, 1.776],
  E52B: [-0.328, -0.568, 2.912, 1.096],
  E52C: [-0.08, -0.568, 3.3, 1.096],
  E52D: [-0.08, -0.608, 3.272, 1.776],
  E52F: [-0.54, -0.608, 2.44, 1.776],
  E536: [0, -0.608, 2.42, 1.776],
  EAA9: [-0.132, 0, 1.168, 0.476],
  EAAA: [-0.132, 0, 1.168, 0.476],
}
const TIME_DIGIT = [0.08, -1, 1.76, 1] as const
const ANY = GLYPHS.E0A4 ?? [0, -0.5, 1.18, 0.5]
const FULL = 0.72

export const glyphHref = (use: Element): string => use.getAttribute('href') ?? ''

export const glyphCode = (use: Element): string => glyphHref(use).slice(1, 5)

export function glyphBox(use: Element | null | undefined, space: number): Extent | null {
  if (!use) return null
  const [x = 0, y = 0, scale = FULL] = numbers(use.getAttribute('transform'))
  const name = glyphCode(use)
  const [left, foot, right, top] = GLYPHS[name] ?? (name.startsWith('E08') ? TIME_DIGIT : ANY)
  const k = (space * scale) / FULL
  return { left: x + left * k, right: x + right * k, top: y - top * k, bottom: y - foot * k }
}

const SPACES_IN_EM = 4

export const signsWidth = (signs: string, size: number): number =>
  [...signs].reduce((width, sign) => {
    const code = sign.codePointAt(0)?.toString(16).toUpperCase() ?? ''
    const [, , right] = GLYPHS[code] ?? ANY
    return width + (right * size) / SPACES_IN_EM
  }, 0)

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

export function textBox(text: Element | null | undefined, from: 'start' | 'end'): Extent | null {
  const [x] = numbers(text?.getAttribute('x') ?? null)
  const [y] = numbers(text?.getAttribute('y') ?? null)
  const sized = [...(text?.querySelectorAll('tspan[font-size]') ?? [])].at(-1)
  const [size] = numbers(sized?.getAttribute('font-size') ?? null)
  const letters = text?.textContent.trim().replace(/\s+/g, ' ').length ?? 0
  if (x === undefined || y === undefined || !size || letters === 0) return null
  const width = letters * CHAR * size
  const left = from === 'start' ? x : x - width
  return { left, right: left + width, top: y - ASCENT * size, bottom: y + DESCENT * size }
}

export function staffSpace(svg: SVGSVGElement): number {
  const heights = [
    ...new Set(
      [...(svg.querySelector('g.staff')?.querySelectorAll(':scope > path') ?? [])].map((line) =>
        Number(/^M\S+ (\S+)/.exec(line.getAttribute('d') ?? '')?.[1]),
      ),
    ),
  ].toSorted((a, b) => a - b)
  const [top = 0, next = 0] = heights
  return next - top
}
