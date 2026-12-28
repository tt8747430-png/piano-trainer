import { keysHolding, type FoundChord } from '@piano/music'

export function useKeysHolding(found: FoundChord | undefined) {
  const { root, quality } = found?.chord ?? {}
  return root && quality ? keysHolding(root, quality) : []
}
