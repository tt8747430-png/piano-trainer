import { syncOf, type PiecesStore } from '@/entities/piece'

export function syncRecording(store: PiecesStore, id: string, ms: number): void {
  const kept = syncOf(ms)
  store.setState(({ recordingSync }) => {
    const { [id]: _was, ...others } = recordingSync
    return { recordingSync: kept === 0 ? others : { ...others, [id]: kept } }
  })
}
