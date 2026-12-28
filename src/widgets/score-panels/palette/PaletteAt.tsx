import type { ReactNode } from 'react'
import { PalettePlaceContext, usePalettePlace, type PalettePlace } from './palette-place'

export function PaletteAt({
  children,
  ...changes
}: Partial<PalettePlace> & { children: ReactNode }) {
  const place = { ...usePalettePlace(), ...changes }
  return <PalettePlaceContext value={place}>{children}</PalettePlaceContext>
}
