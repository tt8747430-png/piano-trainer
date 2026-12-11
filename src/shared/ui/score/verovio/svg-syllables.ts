import { isStaffId } from '@/shared/lib/notation'
import type { Extent, Lyric } from '../layout'
import { textBox } from './svg-glyphs'

export function syllablesOf(svg: SVGSVGElement, at: (box: Extent) => Extent): Lyric[] {
  return [...svg.querySelectorAll('g.verse[id^="v-"]')].flatMap((verse) => {
    const [, staff, tick, n] = verse.id.split('-')
    const box = textBox(verse.querySelector('text'), 'start')
    if (!isStaffId(staff) || !box) return []
    return [{ staff, tick: Number(tick), verse: Number(n), ...at(box) }]
  })
}
