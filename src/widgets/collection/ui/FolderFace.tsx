import { FolderTile, useFolderName, type ShelvedFolder } from '@/entities/library'
import { RowFace } from '@/shared/ui'
import { useHoldsLine } from './use-holds-line'

export interface FolderHolds {
  readonly folders: number
  readonly songs: number
  readonly learned?: number
}

export function FolderFace({ folder, holds }: { folder: ShelvedFolder; holds: FolderHolds }) {
  const nameOf = useFolderName()
  return (
    <>
      <FolderTile look={folder} large />
      <RowFace title={nameOf(folder)} detail={useHoldsLine(holds)} />
    </>
  )
}
