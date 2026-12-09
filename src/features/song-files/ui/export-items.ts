import { useTranslation } from 'react-i18next'
import { say, type MenuAction } from '@/shared/ui'
import type { ExportFiles } from './ExportSheet'
import { GRAPHICS_FORMATS } from '../model/export-graphics'

export function useExportItems(): (files: ExportFiles) => MenuAction[] {
  const { t } = useTranslation('songs')
  const done = (written: () => void, said: string) => () => {
    written()
    say(said)
  }
  return ({ musicXml, midi, audio, graphics }) => [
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
    { key: 'midi', label: t('export.midi'), onSelect: done(midi, t('export.saidMidi')) },
    ...(audio
      ? [
          { key: 'audio', label: t('export.audio'), onSelect: () => audio() },
          { key: 'audioClick', label: t('export.audioClick'), onSelect: () => audio(true) },
        ]
      : []),
    ...(graphics
      ? GRAPHICS_FORMATS.map((format) => ({
          key: format,
          label: t(format === 'svg' ? 'export.graphics' : 'export.image'),
          onSelect: () => graphics(format),
        }))
      : []),
  ]
}
