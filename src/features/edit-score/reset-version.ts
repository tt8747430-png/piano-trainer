import type { PieceId, PiecesStore } from '@/entities/piece'
import { omit } from '@/shared/lib'

export function resetVersion(store: PiecesStore, id: PieceId): (() => void) | null {
  const { versions, versionBasePrints = {} } = store.getState()
  const gone = Object.hasOwn(versions, id) ? versions[id] : undefined
  if (!gone) return null
  const basePrints = versionBasePrints[id]
  store.setState({
    versions: omit(versions, [id]),
    versionBasePrints: omit(versionBasePrints, [id]),
  })
  return () => {
    const now = store.getState()
    if (Object.hasOwn(now.versions, id)) return
    store.setState({
      versions: { ...now.versions, [id]: gone },
      ...(basePrints ? { versionBasePrints: { ...now.versionBasePrints, [id]: basePrints } } : {}),
    })
  }
}
