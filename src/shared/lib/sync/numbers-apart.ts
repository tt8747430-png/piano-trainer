import { freshNumber } from '../fresh-number'
import { sameValue } from '../same-value'
import { isRecord } from '../saved'

type Data = Readonly<Record<string, unknown>>

const COUNTED_ID = /^([a-z]+-)[1-9]\d{0,5}$/
const MADE_AT = ['added', 'made'] as const

function countedItems(data: Data): ReadonlyMap<string, Data> {
  const items = new Map<string, Data>()
  for (const list of Object.values(data)) {
    if (!Array.isArray(list)) continue
    for (const item of list)
      if (isRecord(item) && typeof item.id === 'string' && COUNTED_ID.test(item.id))
        items.set(item.id, item)
  }
  return items
}

function madeApart(mine: Data, theirs: Data): boolean {
  const at = MADE_AT.find((field) => field in mine && field in theirs)
  return at ? mine[at] !== theirs[at] : !sameValue(mine, theirs)
}

export function numbersApart(mine: Data, theirs: Data, base: Data): ReadonlyMap<string, string> {
  const [there, known] = [countedItems(theirs), countedItems(base)]
  return new Map(
    [...countedItems(mine)].flatMap(([id, item]) => {
      const other = there.get(id)
      if (!other || known.has(id) || !madeApart(item, other)) return []
      return [[id, id.replace(COUNTED_ID, `$1${freshNumber()}`)] as const]
    }),
  )
}

export function renumbered(value: unknown, numbers: ReadonlyMap<string, string>): unknown {
  if (typeof value === 'string') return numbers.get(value) ?? value
  if (Array.isArray(value)) return value.map((each: unknown) => renumbered(each, numbers))
  if (!isRecord(value)) return value
  return Object.fromEntries(
    Object.entries(value).map(([key, each]) => [
      numbers.get(key) ?? key,
      renumbered(each, numbers),
    ]),
  )
}
