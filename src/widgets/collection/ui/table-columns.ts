import type { CSSProperties } from 'react'

export interface TableColumns {
  readonly name: string
  readonly second: string
  readonly third?: string
  readonly shares: readonly [number, number, number]
}

const LEAST_THIRD = 112

export function columnWidths(shares: TableColumns['shares']): CSSProperties {
  const total = shares[0] + shares[1] + shares[2]
  const part = (share: number) => `(100cqw - 228px) * ${share / total}`
  return {
    '--name-width': `calc(72px + ${part(shares[0])})`,
    '--third-width': `max(${LEAST_THIRD}px, 28px + ${part(shares[2])})`,
  }
}
