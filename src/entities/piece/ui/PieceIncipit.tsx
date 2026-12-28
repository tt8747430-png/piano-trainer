import { IncipitStaff } from '@piano/ui/music'
import type { ComponentProps } from 'react'
import { incipitOf } from '../model/incipit'
import type { Entry } from '../model/types'

export function PieceIncipit({
  entry,
  ...look
}: { entry: Entry } & Omit<ComponentProps<typeof IncipitStaff>, 'steps'>) {
  return <IncipitStaff steps={incipitOf(entry)} {...look} />
}
