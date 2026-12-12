import { keysHolding, type FoundChord } from '@/shared/lib/music'

export function useKeysHolding(found: FoundChord | undefined) {
  const { root, quality } = found?.chord ?? {}
  return root && quality ? keysHolding(root, quality) : []
}
