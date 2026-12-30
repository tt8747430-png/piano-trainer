import { useNavigate } from '@tanstack/react-router'
import {
  FileUp,
  Link2,
  ListMusic,
  ListPlus,
  Plus,
  Printer,
  Save,
  Shuffle,
  Trash2,
  Upload,
} from 'lucide-react'
import { useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { usePieces, usePiecesStoreApi } from '@/entities/piece'
import type { Style } from '@/entities/pattern'
import { PROGRESSION_NAME_MAX, useProgressionMaking } from '@/entities/progression-library'
import { selectChordPlayer, useSettings } from '@/entities/settings'
import { discardDraft, restoreDraft, saveDraft } from '@/features/manage-items'
import { saveOnline } from '@/features/share'
import {
  dotExtension,
  downloadFile,
  FILE_FORMATS,
  fileTitle,
  mediaType,
  midiFileTitle,
} from '@/shared/lib'
import {
  useLatestCallback,
  useKeyName,
  useLocale,
  useReportError,
  useFileChooser,
} from '@piano/ui/lib'
import {
  sectionKindName,
  randomSheet,
  readChart,
  SECTION_KINDS,
  sectionChords,
  sheetChart,
  type ChordSheet,
} from '@piano/music/arrangement'
import { useChordShare } from '@/shared/lib/chord-share'
import { keyAndMode, numeralOf, numeralsParam, withoutMode, type Numeral } from '@piano/music'
import { useServices } from '@/shared/lib/services'
import { type MenuAction, say, sayUndo, sayWhile } from '@piano/ui'
import { wavFile } from '@/shared/lib/wav'
import { bandMidi, bandSounds } from '../model/engine'
import { watchChordTracks, type ChordTrackInHand } from '../model/use-chord-track'
import { useRecentSheets } from './use-recent-sheets'
import type { SongAct } from './SongMenu'
import type { ChordPlayerRoutes } from '../model/chord-player-routes'

function sheetNumerals(sheet: ChordSheet): Numeral[] | null {
  const key = withoutMode(sheet.key)
  const numerals = sheet.sections.flatMap((section) =>
    sectionChords(section).map(({ chord }) => numeralOf(chord, key)),
  )
  const known = numerals.filter((numeral) => numeral !== null)
  return numerals.length > 0 && known.length === numerals.length ? known : null
}

export type ChordSheetMenu = ReturnType<typeof useChordSheetMenu>

export function useChordSheetMenu({
  hand,
  sheetId,
  name,
  style,
  routes,
  onNew,
  onSaveAs,
  onShare,
  onLibrary,
  onPrint,
}: {
  hand: ChordTrackInHand
  sheetId: string | undefined
  name: string
  style: Style
  routes: Pick<ChordPlayerRoutes, 'openSheet' | 'openChart'>
  onNew: () => void
  onSaveAs: () => void
  onShare: () => void
  onLibrary: () => void
  onPrint: () => void
}) {
  const { t } = useTranslation(['practice', 'common', 'player', 'songs'])
  const navigate = useNavigate()
  const locale = useLocale()
  const keyName = useKeyName()
  const { audio } = useServices()
  const report = useReportError()
  const making = useRef(false)
  const sheets = usePiecesStoreApi()
  const chordShare = useChordShare()
  const progressionMaking = useProgressionMaking()
  const { voicing } = useSettings(selectChordPlayer)
  const { shown, band: setup, tempo } = hand
  const link = usePieces((state) =>
    sheetId === undefined ? null : (state.chordTracks.links[sheetId] ?? null),
  )
  const numerals = sheetNumerals(shown)
  const hasChords = shown.sections.some((section) => section.bars.length > 0)
  const playPlan = () => ({
    sheet: shown,
    style,
    tempo,
    settings: setup,
    block: voicing === 'block',
  })
  const exportMidi = () =>
    downloadFile(
      bandMidi(playPlan(), name, {
        piano: t(`chordPlayer.settings.sounds.${setup.sound}`),
        bass: t('chordPlayer.settings.bass'),
        drums: t('chordPlayer.settings.drums'),
      }),
      midiFileTitle(t('songs:export.files.midi', { title: name, tempo })),
      FILE_FORMATS.midi,
    )
  const exportAudio = useLatestCallback(async function makeAudio(): Promise<void> {
    if (making.current) return
    making.current = true
    sayWhile(t('chordPlayer.exportMenu.making'))
    const { sounds, seconds, gain } = bandSounds(playPlan())
    const rendered = await audio
      .bounce(sounds, seconds, gain)
      .catch((error: unknown) => {
        report(error, window.location.pathname)
        return null
      })
      .finally(() => {
        making.current = false
      })
    if (!rendered)
      return say(t('chordPlayer.exportMenu.failed'), {
        label: t('common:errors.retry'),
        onClick: () => void makeAudio(),
      })
    const channels = Array.from({ length: rendered.numberOfChannels }, (_, at) =>
      rendered.getChannelData(at),
    )
    downloadFile(wavFile(channels, rendered.sampleRate), fileTitle(name), FILE_FORMATS.wav)
    say(t('chordPlayer.exportMenu.made'))
  })
  const exportChart = () =>
    downloadFile(
      new TextEncoder().encode(
        sheetChart(shown, { title: name, tempo }, (kind) => sectionKindName(kind, locale)),
      ),
      fileTitle(name),
      FILE_FORMATS.text,
    )
  const exports: MenuAction[] = [
    { key: 'midi', label: t('chordPlayer.exportMenu.midi'), onSelect: exportMidi },
    { key: 'chart', label: t('chordPlayer.exportMenu.chart'), onSelect: exportChart },
    {
      key: 'audio',
      label: t('chordPlayer.exportMenu.audio'),
      onSelect: () => void exportAudio(),
    },
  ]
  const toProgressions = () => {
    if (!numerals) return
    const made = progressionMaking?.create({
      name: name.slice(0, PROGRESSION_NAME_MAX),
      line: numeralsParam(numerals),
      minor: shown.key.minor,
      ...(shown.key.mode ? { mode: shown.key.mode } : {}),
    })
    if (made) say(t('chordPlayer.savedToProgressions'))
  }
  const inProgressions = () =>
    void navigate({
      to: '/practice/progressions/line',
      search: { p: numeralsParam(numerals ?? []), ...keyAndMode(shown.key) },
    })
  const randomize = () => {
    hand.edit((sheet) => randomSheet(sheet, Math.random))
    sayUndo(t('chordPlayer.randomized', { key: keyName(shown.key) }), hand.undo, watchChordTracks)
  }

  const recent = useRecentSheets(sheetId, routes.openSheet)
  const sheetActs: MenuAction[] = [
    ...recent,
    {
      key: 'new',
      icon: Plus,
      group: 'sheets',
      label: t('chordPlayer.sheets.new'),
      onSelect: onNew,
    },
    {
      key: 'all',
      icon: ListMusic,
      group: 'sheets',
      label: t('chordPlayer.sheets.all'),
      onSelect: onLibrary,
    },
  ]
  const chartPicker = useFileChooser({
    accept: `${dotExtension(FILE_FORMATS.text)},${mediaType(FILE_FORMATS.text)}`,
    onChoose: ([file]) => void importChart(file),
  })
  const pickChart = useLatestCallback(chartPicker.open)
  const fileActs: SongAct[] = [
    {
      key: 'share',
      icon: Link2,
      group: 'file',
      label: t('chordPlayer.online.share'),
      onSelect: onShare,
    },
    {
      key: 'export',
      icon: Upload,
      group: 'file',
      label: t('chordPlayer.exportMenu.label'),
      hidden: !hasChords,
      items: exports,
    },
    {
      key: 'print',
      icon: Printer,
      group: 'file',
      label: t('player:print'),
      hidden: !hasChords,
      onSelect: onPrint,
    },
    {
      key: 'import-chart',
      icon: FileUp,
      group: 'file',
      label: t('chordPlayer.import.action'),
      onSelect: pickChart,
    },
    {
      key: 'randomize',
      icon: Shuffle,
      group: 'file',
      label: t('chordPlayer.randomize'),
      onSelect: randomize,
    },
    {
      key: 'to-progressions',
      icon: ListPlus,
      group: 'file',
      label: t('chordPlayer.toProgressions'),
      hidden: numerals === null,
      onSelect: toProgressions,
    },
    {
      key: 'progressions',
      icon: ListMusic,
      group: 'file',
      label: t('chordPlayer.inProgressions'),
      hidden: numerals === null,
      onSelect: inProgressions,
    },
  ]
  const saveAsAct: MenuAction = {
    key: 'save-as',
    icon: Save,
    group: 'save-as',
    label: t('chordPlayer.save.title'),
    hidden: sheetId !== undefined,
    onSelect: onSaveAs,
  }
  const draftActs: MenuAction[] = [
    {
      key: 'save-draft',
      icon: Save,
      label: t('chordPlayer.draft.save'),
      group: 'draft',
      hidden:
        !hand.draft || sheetId === undefined || (link !== null && !link.mine && !link.canEdit),
      onSelect: () => {
        if (sheetId === undefined) return
        if (!link) {
          saveDraft(sheets, sheetId)
          say(t('chordPlayer.draft.saved', { name }))
          return
        }
        void saveOnline(chordShare, sheets, sheetId).then((sent) =>
          say(t(sent.ok ? 'chordPlayer.online.sent' : 'chordPlayer.online.unsent')),
        )
      },
    },
    {
      key: 'discard-draft',
      icon: Trash2,
      destructive: true,
      label: t('chordPlayer.draft.discard'),
      hidden: !hand.draft || sheetId === undefined,
      onSelect: () => {
        if (sheetId === undefined) return
        const kept = discardDraft(sheets, sheetId)
        sayUndo(
          t('chordPlayer.draft.discarded'),
          () => kept !== null && restoreDraft(sheets, sheetId, kept),
        )
      },
    },
  ]
  const importChart = async (file: File) => {
    const chart = readChart(
      await file.text(),
      (named) =>
        SECTION_KINDS.find(
          (kind) => sectionKindName(kind, locale).toLowerCase() === named.toLowerCase(),
        ) ?? null,
    )
    if (!chart) return say(t('chordPlayer.import.failed', { name: file.name }))
    routes.openChart(chart, chart.title ?? file.name.replace(/\.[^.]+$/, ''))
  }

  return {
    sheets: [...sheetActs, saveAsAct],
    files: fileActs,
    draft: draftActs,
    exports,
    picker: chartPicker.input,
  }
}
