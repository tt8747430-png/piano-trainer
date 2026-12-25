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
  flowCasts,
  focusFlow,
  hasFlows,
  originalWith,
  ownChoice,
  type LayoutRef,
  useLayoutWords,
} from '@/entities/piece'
import { useLocale } from '@/shared/i18n'
import { exportLyrics } from '../model/export-lyrics'
import { exportMidi, exportMovementsMidi } from '../model/export-midi'
import { movementFileTitle } from '../model/movement-titles'
import type { HeardMusic } from '../model/export-audio'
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

interface Movement {
  readonly title?: string
  readonly chart: ChartPiece
}

function movementsOf(chart: ChartPiece): readonly Movement[] {
  const music = musicOf(chart)
  if (!hasFlows(music)) return [{ chart }]
  return flowCasts(music).map(({ id, title }) => ({
    ...(title ? { title } : {}),
    chart: originalWith(chart, focusFlow(music, id)),
  }))
}

const heard = (chart: ChartPiece) => ({
  performance: arrangePiece(chart, ownChoice(chart), catalogPatterns),
  tempo: chart.tempo,
})

function heardSong(chart: ChartPiece, title: string): HeardMusic {
  const [first, ...rest] = movementsOf(chart)
  return {
    ...heard(first?.chart ?? chart),
    title,
    followedBy: rest.map((movement) => heard(movement.chart)),
  }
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
  const words = useLayoutWords()
  return (piece) => {
    const chart = chartOf(piece)
    const title = entryTitles(piece, locale).primary
    const staffNames = staffNamesOf(chart.staves ?? [], locale)
    const movements = movementsOf(chart)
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
            ...(chart.header?.opus ? { opus: chart.header.opus } : {}),
            headings: headingsOf(chart),
            staffNames,
            piano: t('music:sheet.staves.piano'),
            words,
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
            staffTitle,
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
      audio: audioOf(heardSong(chart, title)),
      lyrics: movements.every((movement) => movement.chart.lyrics === undefined)
        ? undefined
        : () =>
            exportLyrics(
              title,
              movements.map((movement) => ({
                ...(movement.title ? { title: movement.title } : {}),
                performance: heard(movement.chart).performance,
              })),
            ),
      midi: () => {
        const names = {
          staff: (place: number) => staffTitle(staffNames[place], place),
          rh: t('common:hands.rh'),
          lh: t('common:hands.lh'),
        }
        const fileName = (song: string, tempo: number) =>
          t('songs:export.files.midi', { title: song, tempo })
        if (movements.length === 1) {
          exportMidi({ ...heard(chart), title, names }, fileName(title, chart.tempo))
          return
        }
        exportMovementsMidi(
          movements.map((movement, at) => ({
            ...heard(movement.chart),
            title: movement.title ? `${title}: ${movement.title}` : title,
            names,
            fileName: fileName(movementFileTitle(title, at, movement.title), movement.chart.tempo),
          })),
          title,
        )
      },
    }
  }
}

export const useSongExport = (piece: Piece): SongFiles => useSongFiles()(piece)
