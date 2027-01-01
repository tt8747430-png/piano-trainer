import { isRecord } from '@/shared/lib'

type PlainParam = string | number | boolean
type ViewParam = PlainParam | readonly Readonly<Record<string, PlainParam>>[]
export type RememberedView = Readonly<Record<string, ViewParam>>
export type Views = Readonly<Record<string, RememberedView>>

const MOST_VIEWS = 200

const isPlainParam = (value: unknown): value is PlainParam =>
  typeof value === 'string' ||
  typeof value === 'boolean' ||
  (typeof value === 'number' && Number.isFinite(value))

const isViewParam = (value: unknown): value is ViewParam =>
  isPlainParam(value) ||
  (Array.isArray(value) &&
    value.every((each) => isRecord(each) && Object.values(each).every(isPlainParam)))

const sameParam = (a: unknown, b: unknown): boolean =>
  a === b || (Array.isArray(a) && JSON.stringify(a) === JSON.stringify(b))

export const viewOf = (
  search: Readonly<Record<string, unknown>>,
  leftOut: ReadonlySet<string> = new Set(),
): RememberedView =>
  Object.fromEntries(
    Object.entries(search).flatMap(([param, value]) =>
      !leftOut.has(param) && isViewParam(value) ? [[param, value]] : [],
    ),
  )

export function sameView(a: object, b: object): boolean {
  const defined = (search: object) =>
    Object.entries(search).filter(([, value]) => value !== undefined)
  const left = defined(a)
  const right = new Map(defined(b))
  return (
    left.length === right.size && left.every(([param, value]) => sameParam(value, right.get(param)))
  )
}

export const latestViews = (views: Iterable<readonly [string, RememberedView]>): Views =>
  Object.fromEntries([...views].slice(-MOST_VIEWS))

export const withView = (views: Views, path: string, view: RememberedView): Views =>
  latestViews([...Object.entries(views).filter(([other]) => other !== path), [path, view]])
