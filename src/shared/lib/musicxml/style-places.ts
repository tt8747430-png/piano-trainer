import { childOf, childrenOf, textOf, type XmlElement } from './xml'

const LEAST_MARKS = 3

const elementsOf = (element: XmlElement): readonly XmlElement[] =>
  element.children.flatMap((child) => (typeof child === 'string' ? [] : [child]))

const directionMarks = (root: XmlElement): readonly XmlElement[] => {
  if (root.name === 'direction') return childrenOf(root, 'direction-type').flatMap(elementsOf)
  return elementsOf(root).flatMap(directionMarks)
}

const placeOf = ({ attrs }: XmlElement): number => Number(attrs['relative-y'] ?? 0)

const groupOf = (mark: XmlElement): string => `${mark.name} ${Math.sign(placeOf(mark))}`

function stylePlaces(root: XmlElement): ReadonlyMap<string, number> {
  const groups = new Map<string, number[]>()
  for (const mark of directionMarks(root)) {
    if (!placeOf(mark)) continue
    groups.set(groupOf(mark), [...(groups.get(groupOf(mark)) ?? []), placeOf(mark)])
  }
  const shared = new Map<string, number>()
  for (const [group, places] of groups) {
    const counts = new Map<number, number>()
    for (const place of places) counts.set(place, (counts.get(place) ?? 0) + 1)
    const [place, count] = [...counts].reduce((most, each) => (each[1] > most[1] ? each : most))
    if (count >= LEAST_MARKS && count > places.length / 2) shared.set(group, place)
  }
  return shared
}

const madeByMuseScore = (root: XmlElement): boolean => {
  const identification = childOf(root, 'identification')
  const encoding = identification && childOf(identification, 'encoding')
  const software = encoding && childOf(encoding, 'software')
  return software !== undefined && textOf(software).startsWith('MuseScore')
}

export function withoutStylePlaces(root: XmlElement): XmlElement {
  const places = madeByMuseScore(root) ? stylePlaces(root) : new Map<string, number>()
  if (places.size === 0) return root
  const moved = (element: XmlElement, inDirection: boolean): XmlElement => {
    const style = inDirection && placeOf(element) ? (places.get(groupOf(element)) ?? 0) : 0
    const inside = inDirection || element.name === 'direction'
    return {
      ...element,
      ...(style === 0
        ? {}
        : { attrs: { ...element.attrs, 'relative-y': String(placeOf(element) - style) } }),
      children: element.children.map((child) =>
        typeof child === 'string' ? child : moved(child, inside),
      ),
    }
  }
  return moved(root, false)
}
