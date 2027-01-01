export const FROM_MEMORY = ['some', 'most', 'all'] as const
export type FromMemory = (typeof FROM_MEMORY)[number]

const SHOWN_EVERY = { some: 2, most: 4 } as const

export function hiddenBars(
  bars: number,
  amount: FromMemory,
  missed: number | null,
): ReadonlySet<number> {
  return new Set(
    Array.from({ length: bars }, (_, bar) => bar).filter(
      (bar) => bar !== missed && (amount === 'all' || bar % SHOWN_EVERY[amount] !== 0),
    ),
  )
}
