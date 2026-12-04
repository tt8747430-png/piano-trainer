import type { ReactNode } from 'react'
import type { ChordSharePort } from '@/shared/api/chord-share'
import { Context } from './context'

export function ChordShareProvider({
  share,
  children,
}: {
  share: ChordSharePort
  children: ReactNode
}) {
  return <Context value={share}>{children}</Context>
}
