import { isRecord } from '@/shared/lib'

const TICKED_KEY = /^(chord|rest-\w+-)(\d+)$/

const doubled = (value: unknown): unknown =>
  typeof value === 'number' && Number.isSafeInteger(value) ? value * 2 : value

function shiftsDoubled(shifts: Record<string, unknown>): Record<string, unknown> {
  return Object.fromEntries(
    Object.entries(shifts).map(([key, shift]) => {
      const [, head, tick] = TICKED_KEY.exec(key) ?? []
      return [head !== undefined && tick !== undefined ? `${head}${Number(tick) * 2}` : key, shift]
    }),
  )
}

export function layoutsDoubled(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(layoutsDoubled)
  if (!isRecord(value)) return value
  return Object.fromEntries(
    Object.entries(value).map(([key, inner]) => [
      key,
      key === 'labelShifts' && isRecord(inner) ? shiftsDoubled(inner) : layoutsDoubled(inner),
    ]),
  )
}

const placesDoubled = (lists: unknown): unknown =>
  isRecord(lists)
    ? Object.fromEntries(
        Object.entries(lists).map(([id, list]) => [
          id,
          Array.isArray(list)
            ? list.map((each) => (isRecord(each) ? { ...each, at: doubled(each.at) } : each))
            : list,
        ]),
      )
    : lists

const liveDoubled = (tempos: unknown): unknown =>
  isRecord(tempos)
    ? Object.fromEntries(
        Object.entries(tempos).map(([id, tempo]) => [
          id,
          isRecord(tempo) && Array.isArray(tempo.beats)
            ? {
                ...tempo,
                beats: tempo.beats.map((beat) =>
                  isRecord(beat)
                    ? { ...beat, tick: doubled(beat.tick), until: doubled(beat.until) }
                    : beat,
                ),
              }
            : tempo,
        ]),
      )
    : tempos

export function ticksDoubled(saved: unknown): unknown {
  if (!isRecord(saved)) return saved
  const laid = layoutsDoubled(saved)
  if (!isRecord(laid)) return laid
  return {
    ...laid,
    ...('annotations' in laid ? { annotations: placesDoubled(laid.annotations) } : {}),
    ...('comments' in laid ? { comments: placesDoubled(laid.comments) } : {}),
    ...('liveTempo' in laid ? { liveTempo: liveDoubled(laid.liveTempo) } : {}),
  }
}
