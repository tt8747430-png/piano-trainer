import { STEPS } from './tables'
import { childOf, childrenOf, numberAt, textAt, textOf, type XmlElement } from './xml'

const STAFF_SIGNS: readonly string[] = ['clef', 'staff-details', 'key', 'time', 'transpose']

interface Untabbed {
  readonly measures: XmlElement[]
  readonly dropped: number
}

const staffNumber = (element: XmlElement): number => numberAt(element, 'staff') ?? 1

const elementsOf = (element: XmlElement): XmlElement[] =>
  element.children.filter((child) => typeof child !== 'string')

function tabStaves(measures: readonly XmlElement[]): number[] {
  const signs = new Map<number, Set<string>>()
  for (const attributes of measures.flatMap((measure) => childrenOf(measure, 'attributes')))
    for (const clef of childrenOf(attributes, 'clef')) {
      const staff = Number(clef.attrs.number ?? 1)
      signs.set(staff, (signs.get(staff) ?? new Set()).add(textAt(clef, 'sign') ?? ''))
    }
  return [...signs].flatMap(([staff, own]) => (own.size === 1 && own.has('TAB') ? [staff] : []))
}

function notesByStaff(measures: readonly XmlElement[]): ReadonlyMap<number, ReadonlySet<string>> {
  const staves = new Map<number, Set<string>>()
  let divisions = 1
  measures.forEach((measure, bar) => {
    let at = 0
    let struck = 0
    for (const child of elementsOf(measure)) {
      const length = (numberAt(child, 'duration') ?? 0) / divisions
      if (child.name === 'attributes') divisions = numberAt(child, 'divisions') ?? divisions
      else if (child.name === 'backup') at -= length
      else if (child.name === 'forward') at += length
      else if (child.name === 'note') {
        if (!childOf(child, 'chord')) {
          struck = at
          at += length
        }
        const pitch = childOf(child, 'pitch')
        if (!pitch) continue
        const key =
          (STEPS[textAt(pitch, 'step') ?? ''] ?? 0) +
          (numberAt(pitch, 'alter') ?? 0) +
          12 * (numberAt(pitch, 'octave') ?? 0)
        const staff = staffNumber(child)
        const place = `${bar} ${struck.toFixed(3)} ${key}`
        staves.set(staff, (staves.get(staff) ?? new Set()).add(place))
      }
    }
  })
  return staves
}

function withoutStaves(
  measure: XmlElement,
  dropped: ReadonlySet<number>,
  renumbered: (staff: number) => number,
): XmlElement {
  const moved = (child: XmlElement | string): XmlElement | string =>
    typeof child !== 'string' && child.name === 'staff'
      ? { ...child, children: [String(renumbered(Number(textOf(child))))] }
      : child
  return {
    ...measure,
    children: measure.children.flatMap((child): (XmlElement | string)[] => {
      if (typeof child === 'string') return [child]
      if (child.name === 'attributes')
        return [
          {
            ...child,
            children: child.children.flatMap((sign): (XmlElement | string)[] => {
              if (typeof sign === 'string') return [sign]
              if (sign.name === 'staves')
                return [
                  { ...sign, children: [String((numberAt(child, 'staves') ?? 1) - dropped.size)] },
                ]
              if (!STAFF_SIGNS.includes(sign.name) || sign.attrs.number === undefined) return [sign]
              const staff = Number(sign.attrs.number)
              return dropped.has(staff)
                ? []
                : [{ ...sign, attrs: { ...sign.attrs, number: String(renumbered(staff)) } }]
            }),
          },
        ]
      if (dropped.has(staffNumber(child))) {
        if (child.name === 'direction') return []
        if (child.name === 'note') {
          const duration = childOf(child, 'duration')
          return duration && !childOf(child, 'chord')
            ? [{ name: 'forward', attrs: {}, children: [duration] }]
            : []
        }
      }
      return [{ ...child, children: child.children.map(moved) }]
    }),
  }
}

export function withoutTablature(measures: XmlElement[]): Untabbed {
  const tabs = tabStaves(measures)
  if (tabs.length === 0) return { measures, dropped: 0 }
  const notes = notesByStaff(measures)
  const notated = [...notes].filter(([staff]) => !tabs.includes(staff)).map(([, own]) => own)
  const dropped = new Set(
    tabs.filter((tab) =>
      notated.some((own) => [...(notes.get(tab) ?? [])].every((note) => own.has(note))),
    ),
  )
  if (dropped.size === 0) return { measures, dropped: 0 }
  const renumbered = (staff: number) =>
    Math.max(1, staff - [...dropped].filter((each) => each < staff).length)
  return {
    measures: measures.map((measure) => withoutStaves(measure, dropped, renumbered)),
    dropped: dropped.size,
  }
}
