import { useHeldWhile, useLocale } from '@piano/ui/lib'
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
import { Group, type MenuAction, type Paint, Row, Sheet } from '@piano/ui'
import { useSongExport, type ExportLayout } from './use-song-export'
import type { MusicXmlFormat } from '../model/export-music-xml'
import type { GraphicsFormat } from '../model/export-graphics'
import { useExportItems } from './export-items'

export interface ExportFiles {
  readonly musicXml?: ((format?: MusicXmlFormat) => void | Promise<void>) | undefined
  readonly midi: () => void | Promise<void>
  readonly lyrics?: (() => void) | undefined
  readonly audio?: ((click?: boolean) => void) | undefined
  readonly practice?: (() => void) | undefined
  readonly graphics?: ((format: GraphicsFormat, ref?: LayoutRef) => Promise<void>) | undefined
  readonly parts?: boolean | undefined
  readonly layouts?: readonly ExportLayout[] | undefined
}

const PDF = { icon: FileText, paint: 'grass' } as const
const IMAGE = { icon: FileImage, paint: 'grass' } as const
const ARCHIVE = { icon: FileArchive, paint: 'sky' } as const
const AUDIO = { icon: FileAudio, paint: 'yellow' } as const

const LOOKS = new Map<string, { readonly icon: LucideIcon; readonly paint: Paint }>([
  ['svg', IMAGE],
  ['png', IMAGE],
  ['musicXml', { icon: FileCode, paint: 'sky' }],
  ['mxl', ARCHIVE],
  ['mscz', ARCHIVE],
  ['midi', { icon: FileMusic, paint: 'lilac' }],
  ['lyrics', { icon: FileType, paint: 'sand' }],
  ['audio', AUDIO],
  ['audioClick', AUDIO],
  ['practice', AUDIO],
])

export function ExportRows({
  items,
  onDone,
}: {
  items: readonly MenuAction[]
  onDone: () => void
}) {
  const { t } = useTranslation('songs')
  return (
    <Group label={t('export.title')}>
      {items.map((item) => (
        <Row
          key={item.key}
          title={item.label}
          {...(LOOKS.get(item.key) ?? PDF)}
          onClick={() => {
            onDone()
            item.onSelect()
          }}
        />
      ))}
    </Group>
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
  const shown = useHeldWhile(subject === null, subject)
  const itemsOf = useExportItems()
  return (
    <Sheet
      laptop="popover"
      open={subject !== null}
      onOpenChange={onOpenChange}
      title={t('export.title')}
      description={shown}
    >
      <ExportRows items={itemsOf(files)} onDone={() => onOpenChange(false)} />
    </Sheet>
  )
}

export function SongExportRows({ piece, onDone }: { piece: Piece; onDone: () => void }) {
  return <ExportRows items={useExportItems()(useSongExport(piece))} onDone={onDone} />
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
