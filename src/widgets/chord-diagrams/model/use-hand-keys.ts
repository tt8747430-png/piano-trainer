import { useMemo } from 'react'
import { useHeldKeys } from '@/features/connect-midi'
import type { Midi } from '@/shared/lib/music'
import { useSoundingKeys } from '@/shared/lib/services'

export function useHandKeys(): ReadonlySet<Midi> {
  const live = useSoundingKeys('live')
  const held = useHeldKeys()
  return useMemo(() => new Set([...live, ...held]), [live, held])
}
