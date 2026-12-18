import { FolderTile, useFolderName, type ShelvedFolder } from '@/entities/library'
import type { RowFaceProps } from '@/shared/ui'
import { useHoldsLine, type FolderHolds } from './use-holds-line'

export function useFolderFace(
  folder: ShelvedFolder,
  holds: FolderHolds,
): RowFaceProps & { title: string } {
  const nameOf = useFolderName()
  return {
    title: nameOf(folder),
    detail: useHoldsLine(holds),
    size: 'place',
    lead: <FolderTile look={folder.look} large />,
  }
}
