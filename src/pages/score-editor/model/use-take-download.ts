import { midiFile, takeFileTitle, type Take } from '@/entities/take'
import { downloadFile, FILE_FORMATS } from '@/shared/lib'
import { useSongTitle } from './use-song-title'

export const downloadTake = (take: Take, title: string) =>
  downloadFile(midiFile(take), takeFileTitle(title, take.made), FILE_FORMATS.midi)

export function useTakeDownload(take: Take): () => void {
  const title = useSongTitle(take.pieceId)
  return () => downloadTake(take, title)
}
