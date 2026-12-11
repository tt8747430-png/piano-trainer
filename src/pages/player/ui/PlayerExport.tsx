import { useTranslation } from 'react-i18next'
import { useStaffTitle } from '@/entities/piece'
import {
  ExportSheet,
  exportMidi,
  type ExportFiles,
  type ScoreFormat,
  type PlayedMusic,
} from '@/features/song-files'

export interface PlayerMusic {
  readonly music: Omit<PlayedMusic, 'names' | 'lead'>
  readonly staves: readonly (string | undefined)[]
  readonly score?: ((format?: ScoreFormat) => void) | undefined
}

export function usePlayerFiles({ music, staves, score }: PlayerMusic): ExportFiles {
  const { t } = useTranslation('common')
  const staffTitle = useStaffTitle()
  const names = {
    staff: (place: number) => staffTitle(staves[place], place),
    rh: t('hands.rh'),
    lh: t('hands.lh'),
  }
  return { score, midi: () => exportMidi({ ...music, names }) }
}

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
