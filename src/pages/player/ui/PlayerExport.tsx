import { useTranslation } from 'react-i18next'
import { useStaffTitle } from '@/entities/piece'
import {
  ExportSheet,
  exportMidi,
  type ExportFiles,
  type MusicXmlFormat,
  type PlayedMusic,
} from '@/features/song-files'
import { say, type MenuAction } from '@/shared/ui'

export interface PlayerMusic {
  readonly music: Omit<PlayedMusic, 'names' | 'lead'>
  readonly staves: readonly (string | undefined)[]
  readonly musicXml?: ((format?: MusicXmlFormat) => void) | undefined
}

export function usePlayerFiles({ music, staves, musicXml }: PlayerMusic): ExportFiles {
  const { t } = useTranslation('common')
  const staffTitle = useStaffTitle()
  const names = {
    staff: (place: number) => staffTitle(staves[place], place),
    rh: t('hands.rh'),
    lh: t('hands.lh'),
  }
  return { musicXml, midi: () => exportMidi({ ...music, names }) }
}

export function useExportItems(files: ExportFiles): MenuAction[] {
  const { t } = useTranslation('songs')
  const done = (written: () => void, said: string) => () => {
    written()
    say(said)
  }
  const { musicXml } = files
  return [
    ...(musicXml
      ? [
          {
            key: 'musicXml',
            label: t('export.musicXml'),
            onSelect: done(() => musicXml('musicxml'), t('export.saidMusicXml')),
          },
          {
            key: 'mxl',
            label: t('export.mxl'),
            onSelect: done(() => musicXml('mxl'), t('export.saidMxl')),
          },
        ]
      : []),
    { key: 'midi', label: t('export.midi'), onSelect: done(files.midi, t('export.saidMidi')) },
  ]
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
