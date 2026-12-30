import type { BarMarks } from '@piano/music'
import type { XmlElement } from './xml'

interface NumberedBar {
  readonly number?: number
  readonly implicit: boolean
}

export function numberedBar({ attrs }: XmlElement): NumberedBar {
  const number = /^\d+$/.test(attrs.number ?? '') ? Number(attrs.number) : undefined
  return {
    ...(number === undefined ? {} : { number }),
    implicit: attrs.implicit === 'yes',
  }
}

type BarCount = Pick<BarMarks, 'uncounted' | 'numberFrom'>

export function barCounts(bars: readonly NumberedBar[]): readonly BarCount[] {
  let before: number | undefined
  return bars.map(({ number, implicit }, index) => {
    const expected = before === undefined || index < 2 ? undefined : before + 1
    if (implicit && index > 0) return { uncounted: true }
    before = number ?? expected
    if (number === undefined || expected === undefined || number === expected) return {}
    return number === expected - 1 ? { uncounted: true } : number > 0 ? { numberFrom: number } : {}
  })
}
