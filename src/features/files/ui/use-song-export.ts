import { useLocale } from '@piano/ui/lib'
import { printedPart, useCreditLinePartsOf } from '@piano/ui/music'
import { useTranslation } from 'react-i18next'
import {
  playersOf,
  asChartPiece,
  entryTitles,
  isDegreePiece,
  musicOf,
  staffNamesOf,
  usePieceHeadingsOf,
  useStaffTitle,
  type ChartPiece,
  type Piece,
  originalWith,
  type LayoutRef,
  printedHeader,
  useCreditNames,
  useLayoutWords,
  viewRefs,
} from '@/entities/piece'
import { heard, heardSong } from '../model/heard-song'
import { exportLyrics } from '../model/export-lyrics'
import { exportMidi, exportMovementsMidi } from '../model/export-midi'
import { movementFileTitle } from '../model/movement-titles'
import { songMovements } from '../model/song-movements'
import { hasPracticeTracks } from '../model/practice-tracks'
import { useAudioExport, usePracticeTracksExport } from './use-audio-export'
import { useGraphicsExport } from './use-graphics-export'
import type { GraphicsFormat } from '../model/export-graphics'
import type { MusicXmlFormat } from '../model/export-music-xml'

type Credit = NonNullable<Piece['credits']>[number]

function creditNames(
  credits: readonly Credit[] | undefined,
  roles: readonly string[],
  said: (names: string) => string,
) {
  const names = (credits ?? []).flatMap((credit) =>
    credit.role !== 'unknown' && roles.includes(credit.role) ? [said(credit.names)] : [],
  )
  return names.length > 0 ? names.join(', ') : undefined
}

const chartOf = (piece: Piece): ChartPiece => (isDegreePiece(piece) ? asChartPiece(piece) : piece)

export interface SongFiles {
  readonly musicXml: (format?: MusicXmlFormat) => Promise<void>
  readonly midi: () => void | Promise<void>
  readonly lyrics: (() => void) | undefined
  readonly audio: (click?: boolean) => void
  readonly practice: (() => void) | undefined
  readonly graphics: (format: GraphicsFormat, ref?: LayoutRef) => Promise<void>
  readonly parts: boolean
  readonly layouts: readonly ExportLayout[]
}

export interface ExportLayout {
  readonly ref: LayoutRef
  readonly name: string
}

export function useSongFiles(): (piece: Piece) => SongFiles {
  const { t } = useTranslation(['music', 'common', 'songs', 'editor'])
  const locale = useLocale()
  const headingsOf = usePieceHeadingsOf()
  const staffTitle = useStaffTitle()
  const audioOf = useAudioExport()
  const exportTracks = usePracticeTracksExport()
  const graphicsOf = useGraphicsExport()
  const words = useLayoutWords()
  const said = useCreditNames()
  const creditParts = useCreditLinePartsOf()
  return (piece) => {
    const chart = chartOf(piece)
    const title = entryTitles(piece, locale).primary
    const staffNames = staffNamesOf(chart.staves ?? [], locale)
    const movements = songMovements(chart)
    const composer = creditNames(chart.credits, ['music', 'words-and-music', 'authors'], said)
    const lyricist = creditNames(
      chart.credits,
      ['words', 'words-and-music', 'authors', 'russian-text'],
      said,
    )
    const credits = { ...(composer ? { composer } : {}), ...(lyricist ? { lyricist } : {}) }
    const header = printedHeader(chart, said)
    return {
      musicXml: async (format) => {
        const { exportMusicXml } = await import('../model/export-music-xml')
        return exportMusicXml(
          musicOf(chart),
          {
            title,
            credits,
            headingsOf: (music) => headingsOf(originalWith(chart, music)),
            staffNames,
            piano: t('music:sheet.staves.piano'),
            words,
          },
          format,
        )
      },
      parts: playersOf(chart).length > 1,
      layouts: [
        ...viewRefs(chart).flatMap((ref) =>
          ref === 'closed' || ref === 'open'
            ? [{ ref, name: t(`editor:layout.layouts.${ref}`) }]
            : [],
        ),
        ...(chart.layouts?.custom ?? [])
          .filter((custom) => custom.players.length > 0)
          .map((custom) => ({
            ref: `custom:${custom.id}` as const,
            name: typeof custom.name === 'string' ? custom.name : custom.name[locale],
          })),
      ],
      graphics: (format, ref) =>
        graphicsOf(
          musicOf(chart),
          {
            title,
            staffNames,
            staffTitle,
            credits: {
              ...credits,
              ...(header?.composer ? { composer: header.composer } : {}),
              ...(header?.lyricist ? { lyricist: header.lyricist } : {}),
              ...(header?.arranger ? { arranger: header.arranger } : {}),
              ...(header?.translator ? { translator: header.translator } : {}),
            },
          },
          format,
          ref,
        )(),
      audio: (click) =>
        audioOf(heardSong(chart, click ? t('songs:export.files.click', { title }) : title))(click),
      practice: hasPracticeTracks(chart.staves ?? [])
        ? () => exportTracks(() => heardSong(chart, title), staffNames)
        : undefined,
      lyrics: movements.every((movement) => movement.chart.lyrics === undefined)
        ? undefined
        : () =>
            exportLyrics(
              title,
              creditParts(header).map(printedPart),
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
        const titled = (movement: string | undefined) =>
          movement ? `${title}: ${movement}` : title
        const [only] = movements
        if (only && movements.length === 1) {
          exportMidi(
            { ...heard(only.chart), title: titled(only.title), names },
            fileName(title, only.chart.tempo),
          )
          return undefined
        }
        return exportMovementsMidi(
          movements.map((movement, at) => ({
            ...heard(movement.chart),
            title: titled(movement.title),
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
