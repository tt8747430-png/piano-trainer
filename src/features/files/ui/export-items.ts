import { useReportError } from '@piano/ui/lib'
import { useTranslation } from 'react-i18next'
import { say, type MenuAction } from '@piano/ui'
import { writeFile } from '../model/write-file'
import type { ExportFiles } from './ExportSheet'
import {
  GRAPHICS_FORMATS,
  GRAPHICS_WORDS,
  PDF_FORMATS,
  type GraphicsFormat,
} from '../model/export-graphics'

export function useExportItems(): (files: ExportFiles) => MenuAction[] {
  const { t } = useTranslation(['songs', 'common'])
  const report = useReportError()
  const done = (write: () => void | Promise<void>, said: string) =>
    function make() {
      void writeFile(write, {
        written: () => say(said),
        failed: (error) => {
          report(error, window.location.pathname)
          say(t('export.fileFailed'), { label: t('common:errors.retry'), onClick: make })
        },
      })
    }
  const graphicsItem =
    (graphics: NonNullable<ExportFiles['graphics']>) => (format: GraphicsFormat) => ({
      key: format,
      label: t(`export.${GRAPHICS_WORDS[format]}`),
      onSelect: () => void graphics(format),
    })
  return ({ musicXml, midi, lyrics, audio, practice, graphics, parts, layouts }) => [
    ...(graphics
      ? PDF_FORMATS.filter((format) => parts || format !== 'parts').map(graphicsItem(graphics))
      : []),
    ...(graphics
      ? (layouts ?? []).map(({ ref, name }) => ({
          key: ref,
          label: t('export.layoutPdf', { name }),
          onSelect: () => void graphics('pdf', ref),
        }))
      : []),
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
          {
            key: 'mscz',
            label: t('export.mscz'),
            onSelect: done(() => musicXml('mscz'), t('export.saidMscz')),
          },
        ]
      : []),
    { key: 'midi', label: t('export.midi'), onSelect: done(midi, t('export.saidMidi')) },
    ...(lyrics
      ? [
          {
            key: 'lyrics',
            label: t('export.lyrics'),
            onSelect: done(lyrics, t('export.saidLyrics')),
          },
        ]
      : []),
    ...(audio
      ? [
          { key: 'audio', label: t('export.audio'), onSelect: () => audio() },
          { key: 'audioClick', label: t('export.audioClick'), onSelect: () => audio(true) },
        ]
      : []),
    ...(practice ? [{ key: 'practice', label: t('export.practice'), onSelect: practice }] : []),
    ...(graphics
      ? GRAPHICS_FORMATS.filter((format) => !PDF_FORMATS.includes(format)).map(
          graphicsItem(graphics),
        )
      : []),
  ]
}
