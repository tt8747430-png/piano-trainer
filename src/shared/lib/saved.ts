type Saved<T> = Partial<Record<keyof T, unknown>>

export const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

export const isCount = (value: unknown): value is number =>
  typeof value === 'number' && Number.isInteger(value) && value >= 0

export function savedObject<T>(value: unknown): Saved<T> {
  const saved: Saved<T> = {}
  if (isRecord(value)) Object.assign(saved, value)
  return saved
}
