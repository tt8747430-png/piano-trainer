import { Link } from '@tanstack/react-router'
import type { ComponentProps } from 'react'
import { noteParam, type Key } from '@piano/music'
import { scaleKindOf } from '../model/todays-practice'

export function ScaleOfDayLink({
  scale,
  ...link
}: { scale: Key } & Omit<ComponentProps<typeof Link>, 'to' | 'params' | 'search'>) {
  return (
    <Link
      {...link}
      to="/play/exercise/$exerciseId"
      params={{ exerciseId: 'scale' }}
      search={{ root: noteParam(scale.tonic), kind: scaleKindOf(scale) }}
    />
  )
}
