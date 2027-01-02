import { numbers, sizeOf } from './svg-glyphs'
import { spaceOf } from './svg-staves'
import { lettersIn } from './svg-letters'

const BEFORE_NOTE = 0.5
const UNDER_NOTES = 0.5
const BETWEEN_WORDS = 0.35

export interface SungWord {
  readonly syllable: Element
  readonly x: number
}

export const attribute = (element: Element | null | undefined, name: string) =>
  numbers(element?.getAttribute(name) ?? null)[0] ?? 0

const shift = (element: Element, name: 'x' | 'y', by: number) =>
  element.setAttribute(name, String(Math.round(attribute(element, name) + by)))

export const sungSize = (syllable: Element) =>
  sizeOf([...syllable.querySelectorAll('tspan[font-size]')].at(-1))

export function linesOfWords(system: Element): SungWord[][] {
  const lines = new Map<number, SungWord[]>()
  for (const syllable of system.querySelectorAll('g.syl')) {
    const text = syllable.querySelector('text')
    const y = attribute(text, 'y')
    const line = lines.get(y) ?? []
    line.push({ syllable, x: attribute(text, 'x') })
    lines.set(y, line)
  }
  return [...lines.values()].map((line) => line.toSorted((a, b) => a.x - b.x))
}

const lettering = (verse: Element): Element[] => {
  const y = attribute(verse.querySelector('text'), 'y')
  const numbered = [...(verse.parentElement?.children ?? [])]
    .filter((beside) => beside.matches('g.label'))
    .flatMap((label) => [...label.querySelectorAll('text')])
    .filter((text) => attribute(text, 'y') === y)
  return [...numbered, ...verse.querySelectorAll('text')]
}

const headsIn = (group: Element) =>
  [...group.querySelectorAll('.notehead use')].map((head) => {
    const [x = 0, y = 0] = numbers(head.getAttribute('transform'))
    return { x, y }
  })

function stavesOf(system: Element): Element[][] {
  const staves: Element[][] = []
  for (const measure of system.querySelectorAll('g.measure'))
    for (const [at, staff] of [...measure.querySelectorAll('g.staff')].entries())
      (staves[at] ??= []).push(staff)
  return staves
}

export function placeWords(svg: SVGSVGElement, family: string) {
  const lettersOf = lettersIn(svg, family)
  if (!lettersOf) return

  const backToNotes = (line: readonly SungWord[]) => {
    let limit = Infinity
    for (const { syllable, x } of line.toReversed()) {
      const letters = lettersOf(syllable)
      const note = syllable.closest('g.chord') ?? syllable.closest('g.note')
      const home = note
        ? Math.min(...headsIn(note).map((head) => head.x)) - BEFORE_NOTE * spaceOf(syllable)
        : x
      const room = letters ? limit - BETWEEN_WORDS * sungSize(syllable) - letters.right : 0
      const by = Number.isFinite(home) ? Math.max(0, Math.min(home - x, room)) : 0
      const verse = syllable.closest('g.verse')
      if (by > 0 && verse) for (const text of lettering(verse)) shift(text, 'x', by)
      limit = x + by
    }
  }

  const clearOfNotes = (staff: readonly Element[]) => {
    const [first] = staff
    if (!first) return
    const space = spaceOf(first)
    const lowest = Math.max(...staff.flatMap(headsIn).map((head) => head.y)) + space / 2
    const verses = staff
      .flatMap((part) => [...part.querySelectorAll('g.verse')])
      .filter((verse) => attribute(verse.querySelector('g.syl text'), 'y') > lowest)
    const tops = verses.flatMap((verse) => {
      const [, moved = 0] = numbers(verse.getAttribute('transform'))
      const letters = lettersOf(verse)
      return letters ? [letters.top - moved] : []
    })
    const by = UNDER_NOTES * space - (Math.min(...tops) - lowest)
    if (!Number.isFinite(by) || by <= 0) return
    const marks = verses.flatMap((verse) => [
      ...lettering(verse),
      ...verse.querySelectorAll('rect'),
    ])
    for (const mark of marks) shift(mark, 'y', by)
  }

  for (const system of svg.querySelectorAll('g.system')) {
    for (const line of linesOfWords(system)) backToNotes(line)
    for (const staff of stavesOf(system)) clearOfNotes(staff)
  }
}
