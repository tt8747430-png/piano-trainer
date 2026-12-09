import type { ReactNode } from 'react'
import { selectKeyboard, useSettings } from '@/entities/settings'
import { octaveShift } from '@/shared/lib/music'
import { OctaveShift } from '@/shared/ui'

export function NoteNames({ children }: { children: ReactNode }) {
  const { middleC } = useSettings(selectKeyboard)
  return <OctaveShift value={octaveShift(middleC)}>{children}</OctaveShift>
}
