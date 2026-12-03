import { useTranslation } from 'react-i18next'
import { useStaffTitle } from '@/entities/piece'
import {
  ExportSheet,
  exportMidi,
  type ExportFiles,
  type MusicXmlFormat,
  type PlayedMusic,
} from '@/features/song-files'
import { say, type MenuAction } from '@/shared/ui'

/** What the Player exports: the music as it plays now, its staves' names, its MusicXML where it has one. */
export interface PlayerMusic {
  readonly music: Omit<PlayedMusic, 'names' | 'lead'>
  /** Each single staff's own name, top down; none where a staff has none. */
  readonly staves: readonly (string | undefined)[]
  /** Export to MusicXML: a piece's music as written; none for a walk or an exercise. */
  readonly musicXml?: ((format?: MusicXmlFormat) => void) | undefined
}

/**
 * The Player's files (ADR 0107; the board's SONGMENU Export): a piece's MusicXML, written or
 * compressed, and the MIDI of the music as the Player plays it now, at the tempo chosen, each part's
 * track named as the screen names it. A walk, a progression or an exercise exports its MIDI alone.
 */
export function usePlayerFiles({ music, staves, musicXml }: PlayerMusic): ExportFiles {
  const { t } = useTranslation('common')
  const staffTitle = useStaffTitle()
  const names = {
    staff: (place: number) => staffTitle(staves[place], place),
    rh: t('hands.rh'),
    lh: t('hands.lh'),
  }
  return { musicXml, midi: () => exportMidi({ ...music, names }) }
}

/** Export's submenu as the board's: MusicXML, Compressed MusicXML (.mxl), MIDI, each said in a toast. */
export function useExportItems(files: ExportFiles): MenuAction[] {
  const { t } = useTranslation('songs')
  const done = (written: () => void, said: string) => () => {
    written()
    say(said)
  }
  const { musicXml } = files
  return [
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
    { key: 'midi', label: t('export.midi'), onSelect: done(files.midi, t('export.saidMidi')) },
  ]
}

/** Export… as a sheet on a phone: the same files, each a row. */
export function PlayerExport({
  open,
  onOpenChange,
  files,
  title,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  files: ExportFiles
  title: string
}) {
  return <ExportSheet subject={open ? title : null} files={files} onOpenChange={onOpenChange} />
}
