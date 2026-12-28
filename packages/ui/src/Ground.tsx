import type { ReactNode } from 'react'
import { GroundContext, Surface, type GroundKind } from './row-surface'

export function Ground({ is, children }: { is: GroundKind; children: ReactNode }) {
  return (
    <GroundContext value={is}>
      <Surface value="page">{children}</Surface>
    </GroundContext>
  )
}
