import { numbers, staffSpace } from './svg-glyphs'
import { lettersIn } from './svg-letters'

const OVER_CHORDS = 0.75

const baselineOf = (tempo: Element): number | undefined =>
  numbers(tempo.querySelector('text')?.getAttribute('y') ?? null)[0]

function raise(tempo: Element, rise: number) {
  const [right = 0, down = 0] = numbers(tempo.getAttribute('transform'))
  if (rise > 0) tempo.setAttribute('transform', `translate(${right}, ${down - Math.round(rise)})`)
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
    const chordTops = [...system.querySelectorAll('g.harm[id^="harm-"]')].flatMap(
      (mark) => lettersOf(mark)?.top ?? [],
    )
    const tempos = [...system.querySelectorAll('g.tempo')].flatMap((tempo) => {
      const baseline = baselineOf(tempo)
      const words = lettersOf(tempo)
      if (baseline === undefined || !words) return []
      const [, down = 0] = numbers(tempo.getAttribute('transform'))
      return [{ tempo, baseline, hangs: words.bottom - down - baseline }]
    })
    const hangs = Math.max(0, ...tempos.map((each) => each.hangs))
    const line = Math.min(
      ...tempos.map(({ baseline }) => baseline),
      ...chordTops.map((top) => top - room - hangs),
    )
    for (const { tempo, baseline } of tempos) raise(tempo, baseline - line)
  }
}
