import { useEffect, useLayoutEffect, useState, type RefObject } from 'react'
import { barMarkId } from '@piano/music/notation'
import { elementsIn } from '../../lib/elements'
import type { Extent, ScoreLayout } from './layout'
import { shiftsApart, type Shifts } from './tempos-apart'
import { SHOWN_TEMPO, unitsPerPx } from './verovio/svg-tempo-row'

const APART_PX = 8

const NONE: Shifts = {}

const shifted = <Mark extends Extent>(mark: Mark, by: number | undefined): Mark =>
  by === undefined ? mark : { ...mark, left: mark.left + by, right: mark.right + by }

const withShifts = (layout: ScoreLayout, shifts: Shifts): ScoreLayout => ({
  ...layout,
  ...(layout.marks ? { marks: layout.marks.map((mark) => shifted(mark, shifts[mark.id])) } : {}),
  ...(layout.barMarks
    ? {
        barMarks: layout.barMarks.map((mark) =>
          shifted(mark, shifts[barMarkId(mark.measure, mark.kind, mark.nth)]),
        ),
      }
    : {}),
})

function measured(sheet: HTMLElement, score: HTMLElement, layout: ScoreLayout): Shifts {
  const tempos = elementsIn(score, `${SHOWN_TEMPO}[id]`, SVGGElement)
  const svg = score.querySelector('svg')
  if (tempos.length === 0 || !svg) return NONE
  const origin = score.getBoundingClientRect()
  const zoom = origin.width / layout.width || 1
  const placed = (box: DOMRect): Extent => ({
    left: (box.left - origin.left) / zoom,
    right: (box.right - origin.left) / zoom,
    top: (box.top - origin.top) / zoom,
    bottom: (box.bottom - origin.top) / zoom,
  })
  const headings = elementsIn(sheet, '[data-slot="bar-label"]', HTMLElement).map((label) => {
    const words = label.ownerDocument.createRange()
    words.selectNodeContents(label)
    return placed(words.getBoundingClientRect())
  })
  const units = unitsPerPx(svg)
  return shiftsApart(
    headings,
    tempos.map((tempo) => {
      const box = placed(tempo.getBoundingClientRect())
      const by = Number.parseFloat(tempo.style.translate) / units || 0
      return { ...box, id: tempo.id, left: box.left - by, right: box.right - by }
    }),
    APART_PX,
  )
}

export function useTemposApart(
  sheet: RefObject<HTMLElement | null>,
  score: RefObject<HTMLElement | null>,
  layout: ScoreLayout | null,
): ScoreLayout | null {
  const [shifts, setShifts] = useState<Shifts>(NONE)
  useEffect(() => {
    const [around, drawn] = [sheet.current, score.current]
    if (!around || !drawn || !layout || !drawn.querySelector('g.tempo[id]')) return
    const measure = () => {
      const found = measured(around, drawn, layout)
      setShifts((held) => (JSON.stringify(held) === JSON.stringify(found) ? held : found))
    }
    const sizes = new ResizeObserver(measure)
    sizes.observe(drawn)
    const words = new MutationObserver(measure)
    words.observe(around, { childList: true, characterData: true, subtree: true })
    return () => {
      sizes.disconnect()
      words.disconnect()
    }
  }, [sheet, score, layout])
  useLayoutEffect(() => {
    const svg = score.current?.querySelector('svg')
    if (!svg || !layout) return
    const units = unitsPerPx(svg)
    for (const tempo of elementsIn(svg, 'g.tempo[id]', SVGGElement)) {
      const by = shifts[tempo.id]
      tempo.style.translate = by === undefined ? '' : `${by * units}px`
    }
  }, [score, layout, shifts])
  return layout && shifts !== NONE ? withShifts(layout, shifts) : layout
}
