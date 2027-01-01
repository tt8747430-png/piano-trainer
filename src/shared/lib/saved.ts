type Saved<T> = Partial<Record<keyof T, unknown>>

export const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

export interface StoredSave {
  readonly state: unknown
  readonly version: number
}

export function readSave(json: string | null): StoredSave | null {
  if (json === null) return null
  try {
    const saved: unknown = JSON.parse(json)
    return isRecord(saved) && typeof saved.version === 'number'
      ? { state: saved.state, version: saved.version }
      : null
  } catch {
    return null
  }
}

export const isCount = (value: unknown): value is number =>
  typeof value === 'number' && Number.isInteger(value) && value >= 0

export const countOf = (value: unknown): number => (isCount(value) ? value : 0)

export const recordOf = (value: unknown): Record<string, unknown> => (isRecord(value) ? value : {})

export const isPercent = (value: unknown): value is number => isCount(value) && value <= 100

export const isMidiValue = (value: unknown): value is number => isCount(value) && value <= 127

export const isText = (value: unknown): value is string => typeof value === 'string'

export const listOf = (value: unknown): readonly unknown[] => (Array.isArray(value) ? value : [])

export const recordsOf = (value: unknown): readonly Record<string, unknown>[] =>
  listOf(value).filter(isRecord)

export const renamedEach = (list: unknown, rename: (id: string) => string): unknown =>
  Array.isArray(list) ? list.map((each: unknown) => (isText(each) ? rename(each) : each)) : list

export const savedInBoth = (words: unknown): unknown =>
  isText(words) ? { en: words, ru: words } : words

export function savedObject<T>(value: unknown): Saved<T> {
  const saved: Saved<T> = {}
  if (isRecord(value)) Object.assign(saved, value)
  return saved
}

export const unchangedSave = (saved: unknown): unknown => saved

export function unionById<T>(
  current: readonly T[],
  recovered: readonly T[],
  idOf: (item: T) => string,
): T[] {
  const held = new Set(current.map(idOf))
  return [...current, ...recovered.filter((item) => !held.has(idOf(item)))]
}

export const withoutFields =
  (...names: readonly string[]) =>
  (saved: unknown): unknown =>
    isRecord(saved)
      ? Object.fromEntries(Object.entries(saved).filter(([name]) => !names.includes(name)))
      : saved
