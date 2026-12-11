import { ExportSheet, type ExportFiles } from '@/features/song-files'

export function PlayerExport({
  open,
  onOpenChange,
  files,
  title,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  files: ExportFiles
  title: string
}) {
  return <ExportSheet subject={open ? title : null} files={files} onOpenChange={onOpenChange} />
}
