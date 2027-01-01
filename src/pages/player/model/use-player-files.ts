import { useTranslation } from 'react-i18next'
import { useStaffTitle } from '@/entities/piece'
import {
  exportMidi,
  hasPracticeTracks,
  useAudioExport,
  usePracticeTracksExport,
  type ExportFiles,
  type PlayedMusic,
  type useSongExport,
} from '@/features/files'

interface PlayerMusic {
  readonly music: Omit<PlayedMusic, 'names' | 'lead'>
  readonly staves: readonly (string | undefined)[]
  readonly song: ReturnType<typeof useSongExport>
}

export function usePlayerFiles({ music, staves, song }: PlayerMusic): ExportFiles {
  const { t } = useTranslation(['common', 'songs'])
  const staffTitle = useStaffTitle()
  const audioOf = useAudioExport()
  const exportTracks = usePracticeTracksExport()
  const names = {
    staff: (place: number) => staffTitle(staves[place], place),
    rh: t('common:hands.rh'),
    lh: t('common:hands.lh'),
  }
  return {
    ...song,
    midi: () =>
      exportMidi(
        { ...music, names },
        t('songs:export.files.midi', { title: music.title, tempo: music.tempo }),
      ),
    audio: audioOf(music),
    practice: hasPracticeTracks(music.performance.staves ?? [])
      ? () => exportTracks(() => music, staves)
      : undefined,
  }
}
