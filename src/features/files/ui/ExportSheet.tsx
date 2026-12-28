import { useLocale } from '@piano/ui/lib'
import {
  FileArchive,
  FileAudio,
  FileCode,
  FileImage,
  FileText,
  FileMusic,
  FileType,
  type LucideIcon,
} from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { entryTitles, type LayoutRef, type Piece } from '@/entities/piece'
import { type Paint, Row, Sheet, SheetContent } from '@piano/ui'
import { useSongExport, type ExportLayout } from './use-song-export'
import type { MusicXmlFormat } from '../model/export-music-xml'
import {
  GRAPHICS_FORMATS,
  GRAPHICS_WORDS,
  PDF_FORMATS,
  type GraphicsFormat,
} from '../model/export-graphics'

export interface ExportFiles {
  readonly musicXml?: ((format?: MusicXmlFormat) => void) | undefined
  readonly midi: () => void
  readonly midiAligned?: (() => void) | undefined
  readonly lyrics?: (() => void) | undefined
  readonly audio?: ((click?: boolean) => void) | undefined
  readonly graphics?: ((format: GraphicsFormat, ref?: LayoutRef) => void) | undefined
  readonly parts?: boolean | undefined
  readonly layouts?: readonly ExportLayout[] | undefined
}

interface Row {
  key: string
  title: string
  icon: LucideIcon
  paint: Paint
  onSelect: () => void
}

function ExportRows({ files, onDone }: { files: ExportFiles; onDone: () => void }) {
  const { t } = useTranslation('songs')
  const graphicsRow = (format: GraphicsFormat): Row => ({
    key: format,
    title: t(`export.${GRAPHICS_WORDS[format]}`),
    icon: PDF_FORMATS.includes(format) ? FileText : FileImage,
    paint: 'grass',
    onSelect: () => files.graphics?.(format),
  })
  const rows: Row[] = [
    ...(files.graphics
      ? PDF_FORMATS.filter((format) => files.parts === true || format !== 'parts').map(graphicsRow)
      : []),
    ...(files.graphics
      ? (files.layouts ?? []).map(({ ref, name }): Row => ({
          key: ref,
          title: t('export.layoutPdf', { name }),
          icon: FileText,
          paint: 'grass',
          onSelect: () => files.graphics?.('pdf', ref),
        }))
      : []),
    ...(files.musicXml
      ? [
          {
            key: 'musicXml',
            title: t('export.musicXml'),
            icon: FileCode,
            paint: 'sky' as const,
            onSelect: () => files.musicXml?.('musicxml'),
          },
          {
            key: 'mxl',
            title: t('export.mxl'),
            icon: FileArchive,
            paint: 'sky' as const,
            onSelect: () => files.musicXml?.('mxl'),
          },
          {
            key: 'mscz',
            title: t('export.mscz'),
            icon: FileArchive,
            paint: 'sky' as const,
            onSelect: () => files.musicXml?.('mscz'),
          },
        ]
      : []),
    {
      key: 'midi',
      title: t('export.midi'),
      icon: FileMusic,
      paint: 'lilac',
      onSelect: files.midi,
    },
    ...(files.midiAligned
      ? [
          {
            key: 'midiAligned',
            title: t('export.midiAligned'),
            icon: FileMusic,
            paint: 'lilac' as const,
            onSelect: files.midiAligned,
          },
        ]
      : []),
    ...(files.lyrics
      ? [
          {
            key: 'lyrics',
            title: t('export.lyrics'),
            icon: FileType,
            paint: 'sand' as const,
            onSelect: files.lyrics,
          },
        ]
      : []),
    ...(files.audio
      ? [
          {
            key: 'audio',
            title: t('export.audio'),
            icon: FileAudio,
            paint: 'yellow' as const,
            onSelect: () => files.audio?.(),
          },
          {
            key: 'audioClick',
            title: t('export.audioClick'),
            icon: FileAudio,
            paint: 'yellow' as const,
            onSelect: () => files.audio?.(true),
          },
        ]
      : []),
    ...(files.graphics
      ? GRAPHICS_FORMATS.filter((format) => !PDF_FORMATS.includes(format)).map(graphicsRow)
      : []),
  ]
  return (
    <ul aria-label={t('export.title')} className="flex flex-col gap-1">
      {rows.map((row) => (
        <li key={row.key}>
          <Row
            title={row.title}
            icon={row.icon}
            paint={row.paint}
            onClick={() => {
              onDone()
              row.onSelect()
            }}
          />
        </li>
      ))}
    </ul>
  )
}

export function ExportSheet({
  subject,
  files,
  onOpenChange,
}: {
  subject: string | null
  files: ExportFiles
  onOpenChange: (open: boolean) => void
}) {
  const { t } = useTranslation('songs')
  return (
    <Sheet laptop="popover" open={subject !== null} onOpenChange={onOpenChange}>
      {subject !== null ? (
        <SheetContent title={t('export.title')} description={subject}>
          <ExportRows files={files} onDone={() => onOpenChange(false)} />
        </SheetContent>
      ) : null}
    </Sheet>
  )
}

export function SongExportRows({ piece, onDone }: { piece: Piece; onDone: () => void }) {
  return <ExportRows files={useSongExport(piece)} onDone={onDone} />
}

export function SongExportSheet({
  piece,
  onOpenChange,
}: {
  piece: Piece | null
  onOpenChange: (open: boolean) => void
}) {
  const [last, setLast] = useState(piece)
  if (piece && piece !== last) setLast(piece)
  const shown = piece ?? last
  return shown ? (
    <SongExport piece={shown} open={piece !== null} onOpenChange={onOpenChange} />
  ) : null
}

function SongExport({
  piece,
  open,
  onOpenChange,
}: {
  piece: Piece
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const locale = useLocale()
  const files = useSongExport(piece)
  return (
    <ExportSheet
      subject={open ? entryTitles(piece, locale).primary : null}
      files={files}
      onOpenChange={onOpenChange}
    />
  )
}
