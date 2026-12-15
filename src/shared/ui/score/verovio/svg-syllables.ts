import { isStaffId } from '@/shared/lib/notation'
import type { Extent, Lyric } from '../layout'
import { numbers, textBox } from './svg-glyphs'

export function syllablesOf(svg: SVGSVGElement, at: (box: Extent) => Extent): Lyric[] {
  return [...svg.querySelectorAll('g.verse[id^="v-"]')].flatMap((verse) => {
    const [, staff, tick, , n] = verse.id.split('-')
    const text = textBox(verse.querySelector('text'), 'start')
    if (!isStaffId(staff) || !text) return []
    const [dx = 0, dy = 0] = numbers(verse.getAttribute('transform'))
    const box = {
      left: text.left + dx,
      right: text.right + dx,
      top: text.top + dy,
      bottom: text.bottom + dy,
    }
    return [{ staff, tick: Number(tick), verse: Number(n), ...at(box) }]
  })
}
