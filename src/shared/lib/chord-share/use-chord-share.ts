import { use } from 'react'
import type { ChordSharePort } from '@/shared/api/chord-share'
import { Context } from './context'

export function useChordShare(): ChordSharePort {
  const share = use(Context)
  if (!share) throw new Error('useChordShare was called outside <ChordShareProvider>')
  return share
}
