import { midiFile, takeFileName, type Take } from '@/entities/take'
import { downloadFile } from '@/shared/lib'
import { useSongTitle } from './use-song-title'

export const downloadTake = (take: Take, title: string) =>
  downloadFile(midiFile(take), takeFileName(title, take.made), 'audio/midi')

export function useTakeDownload(take: Take): () => void {
  const title = useSongTitle(take.pieceId)
  return () => downloadTake(take, title)
}
