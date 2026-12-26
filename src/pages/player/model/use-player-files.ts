import { useTranslation } from 'react-i18next'
import { useStaffTitle, type LayoutRef } from '@/entities/piece'
import {
  exportMidi,
  instrumentCount,
  useAudioExport,
  type ExportFiles,
  type ExportLayout,
  type GraphicsFormat,
  type MusicXmlFormat,
  type PlayedMusic,
} from '@/features/files'

interface PlayerMusic {
  readonly music: Omit<PlayedMusic, 'names' | 'lead'>
  readonly staves: readonly (string | undefined)[]
  readonly musicXml?: ((format?: MusicXmlFormat) => void) | undefined
  readonly lyrics?: (() => void) | undefined
  readonly graphics?: ((format: GraphicsFormat, ref?: LayoutRef) => void) | undefined
  readonly layouts?: readonly ExportLayout[] | undefined
  readonly piano: boolean
}

export function usePlayerFiles({
  music,
  staves,
  musicXml,
  lyrics,
  graphics,
  layouts,
  piano,
}: PlayerMusic): ExportFiles {
  const { t } = useTranslation(['common', 'songs'])
  const staffTitle = useStaffTitle()
  const audioOf = useAudioExport()
  const names = {
    staff: (place: number) => staffTitle(staves[place], place),
    rh: t('common:hands.rh'),
    lh: t('common:hands.lh'),
  }
  return {
    musicXml,
    midi: () =>
      exportMidi(
        { ...music, names },
        t('songs:export.files.midi', { title: music.title, tempo: music.tempo }),
      ),
    lyrics,
    audio: audioOf(music),
    graphics,
    layouts,
    parts: instrumentCount(staves, piano) > 1,
  }
}
