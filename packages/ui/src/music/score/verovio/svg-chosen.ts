import type { Chosen } from '../selection'
import { headY, ledgersOf } from './svg-ledgers'

const placeOf = (element: Element) => {
  const [, staff = '', tick = ''] = element.id.split('-')
  return { staff, tick: Number(tick) }
}

function dotsOf(chord: Element, chosen: ReadonlySet<Element>): Element[] {
  const heads = [...chord.children]
    .filter((child) => child.classList.contains('note'))
    .map((note) => ({ note, y: headY(note) }))
  return [...chord.querySelectorAll(':scope > g.dots > ellipse')].filter((dot) => {
    const cy = Number(dot.getAttribute('cy'))
    const nearest = heads.slice().sort((a, b) => Math.abs(a.y - cy) - Math.abs(b.y - cy))[0]
    return nearest !== undefined && chosen.has(nearest.note)
  })
}

export function chosenParts(
  svg: Element,
  chosen: Chosen,
  keys: ReadonlySet<string> | null,
  { grace = false, tied }: { grace?: boolean; tied?: ReadonlySet<string> } = {},
): Element[] {
  const staves = chosen.staves
  const inChoice = (element: Element) => {
    const { staff, tick } = placeOf(element)
    return (
      tick >= chosen.from && tick < chosen.to && (!staves || staves.some((each) => each === staff))
    )
  }
  if (grace) {
    const graces = [...svg.querySelectorAll('g.note[id^="g-"]')].filter(inChoice)
    return [...graces, ...graces.flatMap(ledgersOf)]
  }
  const notes = [...svg.querySelectorAll('g.note[id^="n-"]')].filter(
    (note) =>
      !note.closest('g.layer.cue') &&
      (tied?.has(note.id) || (inChoice(note) && (!keys || keys.has(note.id)))),
  )
  const marked = new Set(notes)
  const chords = [
    ...new Set(
      notes.flatMap((note) =>
        note.parentElement?.classList.contains('chord') ? [note.parentElement] : [],
      ),
    ),
  ]
  const whole = chords.filter((chord) =>
    [...chord.children]
      .filter((child) => child.classList.contains('note'))
      .every((note) => marked.has(note)),
  )
  const rests = keys
    ? []
    : [...svg.querySelectorAll('g:is(.rest, .mRest)[id^="r-"]')].filter(inChoice)
  return [
    ...notes,
    ...whole,
    ...chords.filter((chord) => !whole.includes(chord)).flatMap((chord) => dotsOf(chord, marked)),
    ...rests,
    ...notes.flatMap(ledgersOf),
  ]
}
