import { numbers } from './svg-glyphs'
import { staffSpace } from './svg-staves'
import { DRAWN_DIAGRAM, DRAWN_LINE } from './svg-chord-diagrams'
import { lettersIn } from './svg-letters'
import { shiftsApart } from '../tempos-apart'

const OVER_CHORDS = 0.75
const APART = 1.5
export const SHOWN_TEMPO = 'g.tempo:not(.mark-not-printed)'
const OPENING = 'g.reh[id^="cl-"]'

const baselineOf = (tempo: Element): number | undefined =>
  numbers(tempo.querySelector('text')?.getAttribute('y') ?? null)[0]

function raise(tempo: Element, rise: number) {
  const [right = 0, down = 0] = numbers(tempo.getAttribute('transform'))
  if (rise !== 0) tempo.setAttribute('transform', `translate(${right}, ${down - Math.round(rise)})`)
}

export function unitsPerPx(svg: SVGSVGElement): number {
  const [, , wide = 0] = numbers(svg.getAttribute('viewBox'))
  const [, , units = 0] = numbers(
    svg.querySelector('svg.definition-scale')?.getAttribute('viewBox') ?? null,
  )
  return wide === 0 ? 0 : units / wide
}

export function raiseTemposToLine(svg: SVGSVGElement, line: number) {
  const [, margin = 0] = numbers(
    svg.querySelector('g.page-margin')?.getAttribute('transform') ?? null,
  )
  const over = -line * unitsPerPx(svg) - margin
  for (const tempo of svg.querySelectorAll('g.tempo')) {
    const baseline = baselineOf(tempo)
    if (baseline !== undefined) raise(tempo, baseline - over)
  }
}

export function raiseTemposOverChords(svg: SVGSVGElement, family: string) {
  const lettersOf = lettersIn(svg, family)
  if (!lettersOf) return
  const room = staffSpace(svg) * OVER_CHORDS
  for (const system of svg.querySelectorAll('g.system')) {
    const chordTops = [
      ...[...system.querySelectorAll('g.harm[id^="harm-"]')].flatMap(
        (mark) => lettersOf(mark)?.top ?? [],
      ),
      ...[...system.querySelectorAll(DRAWN_LINE)].flatMap((line) => lettersOf(line)?.top ?? []),
      ...[...system.querySelectorAll(DRAWN_DIAGRAM)].flatMap((diagram) =>
        numbers(diagram.getAttribute('y')),
      ),
    ]
    const tempos = [...system.querySelectorAll(SHOWN_TEMPO)]
    if (tempos.length === 0) continue
    const openings = [...system.querySelectorAll(OPENING)]
    const row = [...openings, ...tempos].flatMap((mark) => {
      const baseline = baselineOf(mark)
      const words = lettersOf(mark)
      if (baseline === undefined || !words) return []
      const [, down = 0] = numbers(mark.getAttribute('transform'))
      return [{ mark, baseline, hangs: words.bottom - down - baseline }]
    })
    const hangs = Math.max(0, ...row.map((each) => each.hangs))
    const line = Math.min(
      ...row.map(({ baseline }) => baseline),
      ...chordTops.map((top) => top - room - hangs),
    )
    for (const { mark, baseline } of row) raise(mark, baseline - line)
    const placed = (marks: readonly Element[]) =>
      marks.flatMap((mark) => {
        const box = lettersOf(mark)
        return box ? [{ ...box, id: mark.id }] : []
      })
    const shifts = shiftsApart(placed(openings), placed(tempos), staffSpace(svg) * APART)
    for (const tempo of tempos) {
      const [right = 0, down = 0] = numbers(tempo.getAttribute('transform'))
      const by = shifts[tempo.id]
      if (by !== undefined) tempo.setAttribute('transform', `translate(${right + by}, ${down})`)
    }
  }
}
