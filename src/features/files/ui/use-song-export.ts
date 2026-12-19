import { useTranslation } from 'react-i18next'
import { catalogPatterns } from '@/entities/pattern'
import {
  isLeadSheet,
  asChartPiece,
  entryTitles,
  isDegreePiece,
  musicOf,
  staffNamesOf,
  usePieceHeadingsOf,
  useStaffTitle,
  type ChartPiece,
  type Piece,
  arrangePiece,
  ownChoice,
  type LayoutRef,
} from '@/entities/piece'
import { useLocale } from '@/shared/i18n'
import { exportLyrics } from '../model/export-lyrics'
import { exportMidi } from '../model/export-midi'
import { useAudioExport } from './use-audio-export'
import { useGraphicsExport } from './use-graphics-export'
import { instrumentCount, type GraphicsFormat } from '../model/export-graphics'
import { exportMusicXml, type MusicXmlFormat } from '../model/export-music-xml'

type Credit = NonNullable<Piece['credits']>[number]

function creditNames(credits: readonly Credit[] | undefined, roles: readonly string[]) {
  const names = (credits ?? []).flatMap((credit) =>
    credit.role !== 'unknown' && roles.includes(credit.role) ? [credit.names] : [],
  )
  return names.length > 0 ? names.join(', ') : undefined
}

const chartOf = (piece: Piece): ChartPiece => (isDegreePiece(piece) ? asChartPiece(piece) : piece)

export interface SongFiles {
  readonly musicXml: (format?: MusicXmlFormat) => void
  readonly midi: () => void
  readonly lyrics: (() => void) | undefined
  readonly audio: () => void
  readonly graphics: (format: GraphicsFormat, ref?: LayoutRef) => void
  readonly parts: boolean
  readonly layouts: readonly ExportLayout[]
}

export interface ExportLayout {
  readonly ref: LayoutRef
  readonly name: string
}

export function useSongFiles(): (piece: Piece) => SongFiles {
  const { t } = useTranslation(['music', 'common', 'songs'])
  const locale = useLocale()
  const headingsOf = usePieceHeadingsOf()
  const staffTitle = useStaffTitle()
  const audioOf = useAudioExport()
  const graphicsOf = useGraphicsExport()
  return (piece) => {
    const chart = chartOf(piece)
    const title = entryTitles(piece, locale).primary
    const staffNames = staffNamesOf(chart.staves ?? [], locale)
    const composer =
      chart.header?.composer ?? creditNames(chart.credits, ['music', 'words-and-music', 'authors'])
    const lyricist =
      chart.header?.lyricist ??
      creditNames(chart.credits, ['words', 'words-and-music', 'authors', 'russian-text'])
    return {
      musicXml: (format) =>
        exportMusicXml(
          musicOf(chart),
          {
            title,
            ...(composer ? { composer } : {}),
            ...(lyricist ? { lyricist } : {}),
            ...(chart.header?.arranger ? { arranger: chart.header.arranger } : {}),
            ...(chart.header?.translator ? { translator: chart.header.translator } : {}),
            ...(chart.header?.copyright ? { rights: chart.header.copyright } : {}),
            ...(chart.header?.source ? { source: chart.header.source } : {}),
            headings: headingsOf(chart),
            staffNames,
            piano: t('music:sheet.staves.piano'),
          },
          format,
        ),
      parts: instrumentCount(staffNames, !isLeadSheet(chart)) > 1,
      layouts: (chart.layouts?.custom ?? [])
        .filter((custom) => custom.players.length > 0)
        .map((custom) => ({
          ref: `custom:${custom.id}` as const,
          name: typeof custom.name === 'string' ? custom.name : custom.name[locale],
        })),
      graphics: (format, ref) =>
        graphicsOf(
          musicOf(chart),
          {
            title,
            staffNames,
            credits: {
              ...(composer ? { composer } : {}),
              ...(lyricist ? { lyricist } : {}),
              ...(chart.header?.arranger ? { arranger: chart.header.arranger } : {}),
              ...(chart.header?.translator ? { translator: chart.header.translator } : {}),
            },
          },
          format,
          ref,
        )(),
      audio: audioOf({
        performance: arrangePiece(chart, ownChoice(chart), catalogPatterns),
        title,
        tempo: chart.tempo,
      }),
      lyrics:
        chart.lyrics === undefined
          ? undefined
          : () => exportLyrics(arrangePiece(chart, ownChoice(chart), catalogPatterns), title),
      midi: () =>
        exportMidi(
          {
            performance: arrangePiece(chart, ownChoice(chart), catalogPatterns),
            title,
            tempo: chart.tempo,
            names: {
              staff: (place) => staffTitle(staffNames[place], place),
              rh: t('common:hands.rh'),
              lh: t('common:hands.lh'),
            },
          },
          t('songs:export.files.midi', { title, tempo: chart.tempo }),
        ),
    }
  }
}

export const useSongExport = (piece: Piece): SongFiles => useSongFiles()(piece)
