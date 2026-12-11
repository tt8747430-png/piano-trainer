import { useTranslation } from 'react-i18next'
import { say, type MenuAction } from '@/shared/ui'
import type { ExportFiles } from './ExportSheet'

export function useExportItems(): (files: ExportFiles) => MenuAction[] {
  const { t } = useTranslation('songs')
  const done = (written: () => void, said: string) => () => {
    written()
    say(said)
  }
  return ({ score, midi }) => [
    ...(score
      ? [
          {
            key: 'musicXml',
            label: t('export.musicXml'),
            onSelect: done(() => score('musicxml'), t('export.saidMusicXml')),
          },
          {
            key: 'mxl',
            label: t('export.mxl'),
            onSelect: done(() => score('mxl'), t('export.saidMxl')),
          },
          {
            key: 'mscz',
            label: t('export.mscz'),
            onSelect: done(() => score('mscz'), t('export.saidMscz')),
          },
        ]
      : []),
    { key: 'midi', label: t('export.midi'), onSelect: done(midi, t('export.saidMidi')) },
  ]
}
