import { isRecord } from '@/shared/lib'
import { FIRST_RECORDING } from './recordings'

export function offsetsPerRecording(saved: unknown): unknown {
  if (!isRecord(saved) || !('recordingSync' in saved)) return saved
  const { recordingSync, ...rest } = saved
  return {
    ...rest,
    recordingOffsets: isRecord(recordingSync)
      ? Object.fromEntries(
          Object.entries(recordingSync).map(([id, ms]) => [id, { [FIRST_RECORDING]: ms }]),
        )
      : recordingSync,
  }
}
