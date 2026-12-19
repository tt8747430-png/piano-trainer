import { offsetOf, type PiecesStore } from '@/entities/piece'

export function offsetRecording(
  store: PiecesStore,
  pieceId: string,
  recordingId: string,
  ms: number,
): void {
  const kept = offsetOf(ms)
  store.setState(({ recordingOffsets }) => {
    const { [pieceId]: was = {}, ...others } = recordingOffsets
    const { [recordingId]: _was, ...rest } = was
    const offsets = kept === 0 ? rest : { ...rest, [recordingId]: kept }
    return {
      recordingOffsets:
        Object.keys(offsets).length === 0 ? others : { ...others, [pieceId]: offsets },
    }
  })
}
