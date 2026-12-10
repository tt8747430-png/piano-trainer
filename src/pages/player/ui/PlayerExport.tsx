import { useTranslation } from 'react-i18next'
import { useStaffTitle } from '@/entities/piece'
import {
  ExportSheet,
  exportMidi,
  useAudioExport,
  type ExportFiles,
  type MusicXmlFormat,
  type PlayedMusic,
  type GraphicsFormat,
  instrumentCount,
} from '@/features/song-files'

export interface PlayerMusic {
  readonly music: Omit<PlayedMusic, 'names' | 'lead'>
  readonly staves: readonly (string | undefined)[]
  readonly musicXml?: ((format?: MusicXmlFormat) => void) | undefined
  readonly graphics?: ((format: GraphicsFormat) => void) | undefined
  readonly piano: boolean
}

export function usePlayerFiles({
  music,
  staves,
  musicXml,
  graphics,
  piano,
}: PlayerMusic): ExportFiles {
  const { t } = useTranslation('common')
  const staffTitle = useStaffTitle()
  const audioOf = useAudioExport()
  const names = {
    staff: (place: number) => staffTitle(staves[place], place),
    rh: t('hands.rh'),
    lh: t('hands.lh'),
  }
  return {
    musicXml,
    midi: () => exportMidi({ ...music, names }),
    audio: audioOf(music),
    graphics,
    parts: instrumentCount(staves, piano) > 1,
  }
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
