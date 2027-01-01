type Saved<T> = Partial<Record<keyof T, unknown>>

export const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

export const isCount = (value: unknown): value is number =>
  typeof value === 'number' && Number.isInteger(value) && value >= 0

export const countOf = (value: unknown): number => (isCount(value) ? value : 0)

export const recordOf = (value: unknown): Record<string, unknown> => (isRecord(value) ? value : {})

export const isPercent = (value: unknown): value is number => isCount(value) && value <= 100

export const isMidiValue = (value: unknown): value is number => isCount(value) && value <= 127

export const isText = (value: unknown): value is string => typeof value === 'string'

export const listOf = (value: unknown): readonly unknown[] => (Array.isArray(value) ? value : [])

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
