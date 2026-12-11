import { takeBarCount, type Take } from '@/entities/take'

export interface KeptBars {
  readonly first: number
  readonly last: number
}

export const wholeTake = (take: Take): KeptBars => ({ first: 0, last: takeBarCount(take) - 1 })
