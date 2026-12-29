import type { PieceId, PiecesStore } from '@/entities/piece'

const without = <T>(kept: Readonly<Record<PieceId, T>>, id: PieceId): Record<PieceId, T> =>
  Object.fromEntries(Object.entries(kept).filter(([each]) => each !== id))

export function resetVersion(store: PiecesStore, id: PieceId): (() => void) | null {
  const { versions, versionsMadeOn = {} } = store.getState()
  const gone = Object.hasOwn(versions, id) ? versions[id] : undefined
  if (!gone) return null
  const madeOn = versionsMadeOn[id]
  store.setState({
    versions: without(versions, id),
    versionsMadeOn: without(versionsMadeOn, id),
  })
  return () => {
    const now = store.getState()
    if (Object.hasOwn(now.versions, id)) return
    store.setState({
      versions: { ...now.versions, [id]: gone },
      ...(madeOn ? { versionsMadeOn: { ...now.versionsMadeOn, [id]: madeOn } } : {}),
    })
  }
}
