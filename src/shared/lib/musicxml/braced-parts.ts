import { childOf, textAt, textOf, type XmlElement } from './xml'

export function bracedPairs(partList: XmlElement): ReadonlySet<string> {
  const open = new Map<string, XmlElement[]>()
  const upper = new Set<string>()
  for (const child of partList.children) {
    if (typeof child === 'string') continue
    if (child.name === 'score-part') for (const inside of open.values()) inside.push(child)
    if (child.name !== 'part-group') continue
    const number = child.attrs.number ?? '1'
    if (child.attrs.type === 'start') {
      if (textAt(child, 'group-symbol') === 'brace') open.set(number, [])
      continue
    }
    const [first, second, ...more] = open.get(number) ?? []
    open.delete(number)
    if (!first || !second || more.length > 0) continue
    const names = [first, second].map((part) => textOf(childOf(part, 'part-name')))
    if (names[1] === '' || names[0] === names[1]) upper.add(first.attrs.id ?? '')
  }
  return upper
}
