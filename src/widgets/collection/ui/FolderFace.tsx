import type { ShelvedFolder } from '@/entities/library'
import { RowFace } from '@/shared/ui'
import { useFolderFace } from './use-folder-face'
import type { FolderHolds } from './use-holds-line'

export function FolderFace({ folder, holds }: { folder: ShelvedFolder; holds: FolderHolds }) {
  return <RowFace {...useFolderFace(folder, holds)} />
}
