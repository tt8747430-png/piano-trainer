import {
  closestCenter,
  DndContext,
  DragOverlay,
  pointerWithin,
  type CollisionDetection,
  type DragEndEvent,
} from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { useNavigate } from '@tanstack/react-router'
import {
  Cable,
  Drum,
  FileText,
  Keyboard,
  KeyboardMusic,
  Music,
  Plus,
  Search,
  Undo2,
} from 'lucide-react'
import { useMemo, useRef, useState, type ComponentProps, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import type { ChordSheetSong } from '@/entities/book'
import { usePieces, usePiecesStoreApi } from '@/entities/piece'
import {
  defaultPattern,
  styleBook,
  styleVariations,
  catalogPatterns,
  requirePattern,
  usePatterns,
  type Style,
} from '@/entities/pattern'
import {
  PROGRESSION_NAME_MAX,
  progressionMode,
  progressionParam,
  useProgressionMaking,
} from '@/entities/progression-library'
import { selectChordPlayer, useSettings } from '@/entities/settings'
import { LiveKeyboard } from '@/features/playback'
import { discardDraft, restoreDraft, saveDraft } from '@/features/manage-items'
import { saveOnline } from '@/features/share'
import { useOpenShortcuts } from '@/features/shortcuts-help'
import { localText, useKeyName, useLocale, useListFormat } from '@/shared/i18n'
import {
  cn,
  dotExtension,
  downloadFile,
  elementIn,
  FILE_FORMATS,
  fileTitle,
  LANDSCAPE_PHONE,
  LAPTOP,
  mediaType,
  midiFileTitle,
  REDUCED_MOTION,
  useDragSensors,
  useElementSize,
  useLatestCallback,
  useMediaQuery,
  useRootSize,
  useSearchPalette,
} from '@/shared/lib'
import { useReportError } from '@/shared/lib/error-reports'
import {
  sectionKindName,
  addSection,
  arrange,
  duplicateChord,
  duplicateSection,
  insertChord,
  moveChordAcross,
  moveSection,
  MOST_SECTIONS,
  randomSheet,
  readChart,
  relayMeter,
  removeChord,
  removeSection,
  resizeChord,
  SECTION_KINDS,
  sectionBars,
  sectionChords,
  setChord,
  sheetChart,
  sheetToChart,
  withSection,
  writtenOrder,
  type ChordSheet,
  type PerformedChord,
  type Performance,
  type ReadChart,
  type SheetSection as Section,
} from '@/shared/lib/arrangement'
import { useChordShare } from '@/shared/lib/chord-share'
import {
  beatsPerBar,
  keyParam,
  numeralOf,
  numeralsParam,
  parseNumerals,
  printedChord,
  rangeOf,
  NO_CHORD_ENTRY,
  readChordEntry,
  rootsInCapitals,
  type Chord,
  type Numeral,
} from '@/shared/lib/music'
import { useLiveVoice, useServices } from '@/shared/lib/services'
import { modifierCaps, useShortcuts, useShortcutsPlatform } from '@/shared/lib/shortcuts'
import {
  ActionMenu,
  Band,
  BandButton,
  BandClose,
  BandOptions,
  BandPill,
  BandTransport,
  CountInBeat,
  Group,
  KeysIcon,
  type MenuAction,
  type MenuItem,
  PanelPopover,
  PhoneBand,
  PhoneBandButton,
  PhoneTransport,
  Rail,
  RailButton,
  RailPanel,
  Row,
  say,
  sayUndo,
  sayWhile,
  useDragWords,
} from '@/shared/ui'
import { boxName } from '../model/box-name'
import { wavFile } from '@/shared/lib/wav'
import { bandMidi, bandSounds, type BoxPlace } from '../model/engine'
import { keyChords } from '../model/key-chords'
import { KEYS_PX } from '../model/keys-px'
import {
  CHORD_PLAYER_KEYS,
  CHORD_PLAYER_LAPTOP_KEYS,
  litKeys,
  WIDER_THAN_PHONE,
} from '../model/lit-keys'
import { sheetLayout } from '../model/sheet-columns'
import { dropMove, landsOn, readDragId, sectionDragId } from '../model/sheet-dnd'
import { useArrangerPlay } from '../model/use-arranger-play'
import type { ChordTrackInHand } from '../model/use-chord-track'
import { useOnlineSheet } from '../model/use-online-sheet'
import type { ChordPanel, ChordShow } from '../model/view'
import { ArrangerSheet } from './ArrangerSheet'
import { ArrangerStrip, type ArrangerSize } from './ArrangerStrip'
import { ChordDialog } from './ChordDialog'
import {
  AudioBody,
  ChartBody,
  FollowRow,
  KeyBody,
  MidiBody,
  PlaybackBody,
  StyleRows,
  TempoBody,
} from './ChordPlayerPanels'
import { ChordFace, type TileActs } from './ChordTile'
import { KeyChords } from './KeyChords'
import { LibrarySheet } from './LibrarySheet'
import { marksLine } from './marks-line'
import { SectionSheet } from './SectionSheet'
import { ChordSheetScore, type ChordSheetMusic } from './ChordSheetScore'
import { SheetSection } from './SheetSection'
import { PhoneMenu, type PhonePage } from './PhoneMenu'
import { useRecentSheets } from './use-recent-sheets'
import { CHART_HOOK, tileAt } from './dom-hooks'

const SHEET_KEYS = { start: ['Space'], cancel: ['Escape'], end: ['Space', 'Enter'] }
const DROP_ANIMATION = { duration: 200, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }

const scopedCollision: CollisionDetection = (args) => {
  const active = readDragId(args.active.id)
  const scoped = {
    ...args,
    droppableContainers: args.droppableContainers.filter((container) => {
      const over = readDragId(container.id)
      return active !== null && over !== null && landsOn(active, over)
    }),
  }
  const under = pointerWithin(scoped)
  return under.length > 0 ? under : closestCenter(scoped)
}

export interface ChordSheetPrint {
  readonly title: string
  readonly performance: Performance
  readonly tempo: number
  readonly headings: readonly string[]
  readonly chartName?: (chord: PerformedChord) => string
  readonly onDone: () => void
}

export interface ChordPlayerRoutes {
  openSheet(id: string | undefined): void
  openLine(numerals: readonly Numeral[], minor: boolean, name: string): void
  openSong(song: ChordSheetSong): void
  openChart(chart: ReadChart, name: string): void
}

function typedChord(typed: string, previous: Chord | undefined): Chord | null {
  const entry = readChordEntry(rootsInCapitals(typed), previous)
  return entry === NO_CHORD_ENTRY ? null : entry
}

function sheetNumerals(sheet: ChordSheet): Numeral[] | null {
  const numerals = sheet.sections.flatMap((section) =>
    sectionChords(section).map(({ chord }) => numeralOf(chord, sheet.key)),
  )
  const known = numerals.filter((numeral) => numeral !== null)
  return numerals.length > 0 && known.length === numerals.length ? known : null
}

type Popped = 'options' | 'key' | 'tempo' | 'style' | 'midi'

const UNDER_THE_BAND: ComponentProps<typeof PanelPopover>['collisionAvoidance'] = { side: 'none' }

const RAIL: readonly {
  readonly panel: Exclude<ChordPanel, 'none'>
  readonly icon: typeof Music
}[] = [
  { panel: 'chords', icon: Music },
  { panel: 'styles', icon: Drum },
  { panel: 'arranger', icon: KeyboardMusic },
  { panel: 'chart', icon: FileText },
]

const FIRST_CHORD: BoxPlace = { section: 0, index: 0 }
const FOOT = { block: '--docked' }
const OVER = { block: '--over-docked' }
const HEARD_MS = 750

export function ChordPlayer({
  hand,
  sheetId,
  name,
  routes,
  panel,
  onPanel,
  keysShown,
  onKeys,
  show,
  onShow,
  onNew,
  onSaveAs,
  onShare,
  sheetMusic,
  songPrint,
}: {
  hand: ChordTrackInHand
  sheetId: string | undefined
  name: string
  routes: ChordPlayerRoutes
  panel: ChordPanel
  onPanel(panel: ChordPanel): void
  keysShown: boolean
  onKeys(shown: boolean): void
  show: ChordShow
  onShow(show: ChordShow): void
  onNew(): void
  onSaveAs(): void
  onShare(): void
  sheetMusic: (shown: ChordSheetMusic) => ReactNode
  songPrint: (printed: ChordSheetPrint) => ReactNode
}) {
  const navigate = useNavigate()
  const palette = useSearchPalette()
  const openShortcuts = useOpenShortcuts()
  const sheets = usePiecesStoreApi()
  const { t } = useTranslation(['practice', 'common', 'player', 'piece', 'songs'])
  const list = useListFormat()
  const { audio } = useServices()
  const report = useReportError()
  const making = useRef(false)
  const locale = useLocale()
  const keyName = useKeyName()
  const patterns = usePatterns()
  const book = useMemo(() => styleBook(patterns), [patterns])
  const prefs = useSettings(selectChordPlayer)
  const laptop = useMediaQuery(LAPTOP)
  const widerThanPhone = useMediaQuery(WIDER_THAN_PHONE)
  const side = useMediaQuery(LANDSCAPE_PHONE)
  const { shown, band: setup, tempo } = hand
  const style = book.get(setup.style)
  const variations = styleVariations(style)
  const band = useArrangerPlay({
    sheet: shown,
    style,
    tempo,
    settings: setup,
    block: prefs.voicing === 'block',
    follow: prefs.follow,
    styleName: localText(style.name, locale),
  })
  const { playing, lit: ownLit, beat: ownBeat } = band
  const online = useOnlineSheet(sheetId, playing ? ownLit : null, playing ? ownBeat : null)
  const theirs = playing ? null : online.remote
  const lit = theirs ? { section: theirs.section, index: theirs.index } : ownLit
  const beat = theirs ? theirs.beat : ownBeat
  const link = usePieces((state) =>
    sheetId === undefined ? null : (state.chordTracks.links[sheetId] ?? null),
  )
  const chordShare = useChordShare()
  const [foot, setFoot] = useState<HTMLDivElement | null>(null)
  useRootSize(foot, FOOT)
  const [over, setOver] = useState<HTMLDivElement | null>(null)
  useRootSize(over, OVER)
  const [tagged, setTagged] = useState<number | null>(null)
  const [dialog, setDialog] = useState<{
    place: BoxPlace
    aside: 'start' | 'end'
    typed?: string
  } | null>(null)
  const standsOnKeys = keysShown && !laptop && dialog !== null
  const [picked, setPicked] = useState<BoxPlace | null>(null)
  const [added, setAdded] = useState<BoxPlace | null>(null)
  if (playing && ownLit && (ownLit.section !== picked?.section || ownLit.index !== picked.index))
    setPicked(ownLit)
  const [inHand, setInHand] = useState<string | null>(null)
  const reduced = useMediaQuery(REDUCED_MOTION)
  const [library, setLibrary] = useState(false)
  const [opened, setOpened] = useState<number | null>(null)
  const [popped, setPopped] = useState<Popped | null>(null)
  const [page, setPage] = useState<PhonePage | null>(null)
  const [phoneArranger, setPhoneArranger] = useState<ArrangerSize>('compact')
  const meter = shown.meter
  const chartBox = useRef<HTMLDivElement>(null)
  const { width: chartWidth } = useElementSize(chartBox)
  const layout = useMemo(
    () =>
      sheetLayout(
        shown.sections.map((section) =>
          sectionChords(section).map(({ chord, beats }) => ({
            beats,
            name: boxName(chord, shown.key, prefs.names),
            inset: beats === 1 ? 4 : 8,
          })),
        ),
        beatsPerBar(meter),
        widerThanPhone ? 4 : 2,
        chartWidth,
      ),
    [shown.sections, shown.key, prefs.names, meter, widerThanPhone, chartWidth],
  )

  const inSection = (section: number, change: (each: Section) => Section) =>
    hand.editShown((sheet) => withSection(sheet, section, change))
  const chordAt = (place: BoxPlace) => {
    const section = shown.sections[place.section]
    return section ? sectionChords(section)[place.index] : undefined
  }
  const shownChord = chordAt(lit ?? picked ?? added ?? FIRST_CHORD) ?? chordAt(FIRST_CHORD)
  const shownKeys = litKeys(shownChord?.chord)
  const sounds = lit !== null
  const shownSounding = useMemo(() => new Set(sounds ? shownKeys.keys : []), [sounds, shownKeys])
  const voice = useLiveVoice()
  const hear = (chord: Chord) => {
    if (playing) return
    const { keys } = litKeys(chord)
    const [first] = keys
    if (first === undefined) return
    voice.down(first, keys)
    window.setTimeout(() => voice.up(first), HEARD_MS)
  }
  const undoable = (message: string) => sayUndo(message, hand.undo)
  const openAt = useLatestCallback((place: BoxPlace, typed?: string) => {
    setPicked(place)
    const box = document.querySelector(tileAt(place))?.getBoundingClientRect()
    const aside = box && box.left + box.width / 2 < window.innerWidth / 2 ? 'end' : 'start'
    setDialog(typed === undefined ? { place, aside } : { place, aside, typed })
    const held = shown.sections[place.section]
    const now = held ? sectionChords(held)[place.index]?.chord : undefined
    const read = typed === undefined ? null : typedChord(typed, now)
    if (read) {
      if (!now || printedChord(now) !== printedChord(read))
        inSection(place.section, (each) => setChord(each, place.index, read))
      hear(read)
    }
  })
  const removeAt = useLatestCallback((place: BoxPlace) => {
    const gone = chordAt(place)
    if (!gone) return
    inSection(place.section, (section) => removeChord(section, place.index))
    setDialog(null)
    setPicked(null)
    undoable(t('chordPlayer.deleted', { chord: printedChord(gone.chord) }))
  })
  const resizeAt = useLatestCallback((place: BoxPlace, beats: number) =>
    inSection(place.section, (section) => resizeChord(section, place.index, beats)),
  )
  const addTo = useLatestCallback((section: number, typed?: string) => {
    const held = shown.sections[section]
    const chords = held ? sectionChords(held) : []
    const read = typed === undefined ? null : typedChord(typed, chords.at(-1)?.chord)
    const last = read ??
      chords.at(-1)?.chord ?? {
        root: shown.key.tonic,
        quality: shown.key.minor ? 'min' : 'maj',
      }
    inSection(section, (each) => insertChord(each, sectionChords(each).length, last, meter))
    setPicked({ section, index: chords.length })
  })
  const playAt = useLatestCallback((place: BoxPlace) => {
    if (playing) return band.toggle()
    setPicked(place)
    band.toggle(place)
  })
  const moveBy = useLatestCallback((place: BoxPlace, step: -1 | 1) => {
    const count = (section: number) => {
      const held = shown.sections[section]
      return held ? sectionChords(held).length : 0
    }
    const inside = place.index + step
    const to: BoxPlace | null =
      inside >= 0 && inside < count(place.section)
        ? { section: place.section, index: inside }
        : step < 0 && place.section > 0
          ? { section: place.section - 1, index: count(place.section - 1) }
          : step > 0 && place.section < shown.sections.length - 1
            ? { section: place.section + 1, index: 0 }
            : null
    if (!to) return
    hand.editShown((sheet) => moveChordAcross(sheet, place, to))
    setPicked(to)
    requestAnimationFrame(() => elementIn(document, tileAt(to), HTMLElement)?.focus())
  })
  const acts = useMemo<TileActs & { add(section: number, typed?: string): void }>(
    () => ({
      open: openAt,
      select: setPicked,
      remove: removeAt,
      resize: resizeAt,
      play: playAt,
      move: moveBy,
      add: addTo,
    }),
    [openAt, setPicked, removeAt, resizeAt, playAt, moveBy, addTo],
  )
  const changeSection = useLatestCallback(
    (index: number, change: Partial<Pick<Section, 'repeats' | 'variation'>>) =>
      inSection(index, (each) => ({ ...each, ...change })),
  )

  const numerals = sheetNumerals(shown)
  const hasChords = shown.sections.some((section) => section.bars.length > 0)
  const toggle = () => band.toggle(picked && chordAt(picked) ? picked : undefined)
  const first: BoxPlace = { section: 0, index: 0 }
  const toStart = () => {
    setPicked(first)
    if (playing) band.playFrom(first)
  }
  const loopSection = picked?.section ?? lit?.section ?? 0
  const toggleLoop = () => band.setLoop(band.looped === null ? loopSection : null)
  const loopName = (index: number) =>
    sectionKindName(shown.sections[index]?.kind ?? 'verse', locale)
  const loopLabel =
    band.looped !== null
      ? t('chordPlayer.looping', { name: loopName(band.looped) })
      : t('chordPlayer.loop', { name: loopName(loopSection) })
  const metronome = setup.click
  const toggleMetronome = () => hand.setBand({ click: !metronome })

  const caps = modifierCaps(useShortcutsPlatform())
  useShortcuts(t('chordPlayer.shortcuts.group'), [
    { label: t('chordPlayer.shortcuts.playStop'), combo: { key: ' ' }, run: toggle },
    { label: t('chordPlayer.shortcuts.undo'), combo: { code: 'KeyZ', mod: true }, run: hand.undo },
    {
      label: t('chordPlayer.shortcuts.redo'),
      combo: { code: 'KeyZ', mod: true, shift: true },
      run: hand.redo,
    },
    { label: t('chordPlayer.shortcuts.chords'), shown: ['← → ↑ ↓'] },
    { label: t('chordPlayer.shortcuts.edit'), shown: ['Enter'] },
    { label: t('chordPlayer.shortcuts.type'), shown: ['A – G'] },
    { label: t('chordPlayer.shortcuts.length'), shown: [caps.shift, '← →'] },
    { label: t('chordPlayer.shortcuts.move'), shown: [caps.alt, '← →'] },
    { label: t('chordPlayer.shortcuts.remove'), shown: ['Backspace'] },
  ])

  const sensors = useDragSensors(SHEET_KEYS)
  const sectionIds = useMemo(
    () => Array.from({ length: shown.sections.length }, (_, i) => sectionDragId(i)),
    [shown.sections.length],
  )
  const tiles = keyChords(shown.key)
  const chooseStyle = (chosen: Style) => {
    hand.setBand({ style: chosen.id })
    if (chosen.meter !== hand.sheet.meter) {
      hand.edit((sheet) => relayMeter(sheet, chosen.meter))
      undoable(t('chordPlayer.laidOut', { meter: chosen.meter }))
    }
  }
  const sectionName = (index: number) => {
    const section = shown.sections[index]
    return section ? sectionKindName(section.kind, locale) : undefined
  }
  const words = useDragWords(
    (id, carried) => {
      const dragged = readDragId(id)
      if (!dragged) return undefined
      const sections = shown.sections.length
      if (dragged.kind === 'key') {
        const chord = tiles[dragged.index]
        return chord ? { name: printedChord(chord) } : undefined
      }
      const name = sectionName(dragged.section)
      const section = shown.sections[dragged.section]
      if (!name || !section) return undefined
      if (dragged.kind === 'section') return { name, place: dragged.section + 1, count: sections }
      const count = sectionChords(section).length
      if (dragged.kind === 'chord') {
        const chord = chordAt(dragged)
        return chord
          ? { name: printedChord(chord.chord), place: dragged.index + 1, count }
          : undefined
      }
      const from = readDragId(carried)
      const stays = from?.kind === 'chord' && from.section === dragged.section
      return { name, place: stays ? count : count + 1, count: stays ? count : count + 1 }
    },
    (active, over) => dropMove(active, over) !== null,
  )
  const onDrop = ({ active, over }: DragEndEvent) => {
    setInHand(null)
    const move = dropMove(active.id, over?.id)
    if (move?.kind === 'section') hand.edit((sheet) => moveSection(sheet, move.from, move.to))
    else if (move?.kind === 'chord')
      hand.editShown((sheet) => moveChordAcross(sheet, move.from, move.to))
    else if (move?.kind === 'key') {
      const chord = tiles[move.key]
      if (chord)
        inSection(move.to.section, (each) =>
          insertChord(each, Math.min(move.to.index, sectionChords(each).length), chord, meter),
        )
    }
  }
  const addKeyChord = (chord: (typeof tiles)[number]) => {
    if (picked && chordAt(picked)) {
      inSection(picked.section, (each) => setChord(each, picked.index, chord))
      return
    }
    const last = shown.sections.length - 1
    const section = shown.sections[last]
    if (!section) return
    setAdded({ section: last, index: sectionChords(section).length })
    inSection(last, (each) => insertChord(each, sectionChords(each).length, chord, meter))
  }
  const held = readDragId(inHand)
  const heldChord =
    held?.kind === 'chord' ? chordAt({ section: held.section, index: held.index }) : undefined
  const heldSection = held?.kind === 'section' ? shown.sections[held.section] : undefined
  const heldKey = held?.kind === 'key' ? tiles[held.index] : undefined
  const deleteSection = useLatestCallback((index: number) => {
    const section = shown.sections[index]
    if (!section) return
    setOpened(null)
    hand.edit((sheet) => removeSection(sheet, index))
    undoable(t('chordPlayer.sectionDeleted', { name: sectionKindName(section.kind, locale) }))
  })
  const openedSection = opened === null ? undefined : shown.sections[opened]
  const dialogChord = dialog ? chordAt(dialog.place) : undefined
  const dialogBar = useMemo(() => {
    const section = dialog ? shown.sections[dialog.place.section] : undefined
    if (!dialog || !section) return null
    const bars = sectionBars(section, meter)
    const at = bars.findIndex((bar) =>
      bar.pieces.some((piece) => piece.chord === dialog.place.index),
    )
    const bar = bars[at]
    return bar?.wrong
      ? t('chordPlayer.wrongBarSheet', { bar: at + 1, count: bar.beats, beats: beatsPerBar(meter) })
      : null
  }, [dialog, shown.sections, meter, t])

  const chartPicker = useRef<HTMLInputElement>(null)
  const progressionMaking = useProgressionMaking()
  const styleName = localText(style.name, locale)
  const playLabel = playing ? t('chordPlayer.stop') : t('chordPlayer.play')
  const keyHead = t('chordPlayer.keyChords', { key: keyName(shown.key) })
  const state = hand.draft
    ? t('chordPlayer.draft.label')
    : online.live
      ? t('chordPlayer.live')
      : sheetId === undefined
        ? t('chordPlayer.unsaved')
        : t('chordPlayer.saved')

  const playPlan = () => ({
    sheet: shown,
    style,
    tempo,
    settings: setup,
    block: prefs.voicing === 'block',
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
  const sectionHeadings = useMemo(
    () =>
      shown.sections.map(
        (section) =>
          sectionKindName(section.kind, locale) +
          (section.repeats === 1 ? '' : ` ×${section.repeats}`),
      ),
    [shown.sections, locale],
  )
  const [printing, setPrinting] = useState(false)
  const printed = useMemo(
    () =>
      printing
        ? arrange(sheetToChart(shown, writtenOrder(shown)), {
            tonic: shown.key.tonic,
            pattern: requirePattern(catalogPatterns, defaultPattern('chords')).pattern,
          })
        : null,
    [printing, shown],
  )
  const printedName = useMemo(
    () =>
      prefs.names === 'chords'
        ? undefined
        : (chord: Chord) => boxName(chord, shown.key, prefs.names),
    [prefs.names, shown.key],
  )
  const toProgressions = () => {
    if (!numerals) return
    const made = progressionMaking?.create({
      name: name.slice(0, PROGRESSION_NAME_MAX),
      line: numeralsParam(numerals),
      minor: shown.key.minor,
    })
    if (made) say(t('chordPlayer.savedToProgressions'))
  }
  const inProgressions = () =>
    void navigate({
      to: '/practice/progressions/line',
      search: { p: numeralsParam(numerals ?? []), key: keyParam(shown.key) },
    })
  const randomize = () => {
    hand.edit((sheet) => randomSheet(sheet, Math.random))
    undoable(t('chordPlayer.randomized', { key: keyName(shown.key) }))
  }

  const recent = useRecentSheets(sheetId, routes.openSheet)
  const sheetActs: MenuAction[] = [
    ...recent,
    {
      key: 'new',
      group: 'sheets',
      unnamed: true,
      label: t('chordPlayer.sheets.new'),
      onSelect: onNew,
    },
    {
      key: 'all',
      group: 'sheets',
      unnamed: true,
      label: t('chordPlayer.sheets.all'),
      onSelect: () => setLibrary(true),
    },
  ]
  const pickChart = useLatestCallback(() => chartPicker.current?.click())
  const fileActs: MenuItem[] = [
    {
      key: 'share',
      group: 'file',
      unnamed: true,
      label: t('chordPlayer.shareMenu'),
      onSelect: onShare,
    },
    {
      key: 'export',
      group: 'file',
      unnamed: true,
      label: t('chordPlayer.exportMenu.label'),
      hidden: !hasChords,
      items: [
        { key: 'export-midi', label: t('chordPlayer.exportMenu.midi'), onSelect: exportMidi },
        { key: 'export-chart', label: t('chordPlayer.exportMenu.chart'), onSelect: exportChart },
        {
          key: 'export-audio',
          label: t('chordPlayer.exportMenu.audio'),
          onSelect: () => void exportAudio(),
        },
      ],
    },
    {
      key: 'print',
      group: 'file',
      unnamed: true,
      label: t('player:print'),
      hidden: !hasChords,
      onSelect: () => setPrinting(true),
    },
    {
      key: 'import-chart',
      group: 'file',
      unnamed: true,
      label: t('chordPlayer.import.action'),
      onSelect: pickChart,
    },
    {
      key: 'randomize',
      group: 'file',
      unnamed: true,
      label: t('chordPlayer.randomize'),
      onSelect: randomize,
    },
    {
      key: 'to-progressions',
      group: 'file',
      unnamed: true,
      label: t('chordPlayer.toProgressions'),
      hidden: numerals === null,
      onSelect: toProgressions,
    },
    {
      key: 'progressions',
      group: 'file',
      unnamed: true,
      label: t('chordPlayer.inProgressions'),
      hidden: numerals === null,
      onSelect: inProgressions,
    },
  ]
  const saveAsAct: MenuAction = {
    key: 'save-as',
    group: 'save-as',
    unnamed: true,
    label: t('chordPlayer.saveAs'),
    hidden: sheetId !== undefined,
    onSelect: onSaveAs,
  }
  const draftActs: MenuAction[] = [
    {
      key: 'save-draft',
      label: t('chordPlayer.draft.save'),
      group: 'draft',
      unnamed: true,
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

  const arrangerOn = prefs.follow
  const arrangerInHeader = arrangerOn && !laptop && side && phoneArranger !== 'full'
  const arrangerFloats = arrangerOn && !laptop && side && phoneArranger === 'full'
  const arranger = { ...band.panel, toggle }
  const arrangerStrip = (size: ArrangerSize, where: 'panel' | 'dock' | 'phone' | 'header') => (
    <ArrangerStrip
      panel={arranger}
      device={band.device}
      size={size}
      wide={where === 'dock' || (where === 'phone' && arrangerFloats)}
      flat={where === 'panel'}
      noStart={where === 'header'}
      onSize={(next) => {
        if (where === 'phone' || where === 'header') return setPhoneArranger(next)
        if (next === 'full') onPanel('arranger')
      }}
    />
  )

  const chart = (
    <DndContext
      sensors={sensors}
      collisionDetection={scopedCollision}
      accessibility={words}
      onDragStart={({ active }) => setInHand(String(active.id))}
      onDragEnd={onDrop}
      onDragCancel={() => setInHand(null)}
    >
      <div
        data-toast-over={laptop ? (panel === 'none' ? 'rail' : 'panel') : undefined}
        className="flex min-h-0 flex-1 flex-col lg:flex-row"
      >
        {laptop ? (
          <Rail
            label={t('common:panels')}
            value={panel === 'none' ? null : panel}
            panel={
              panel === 'none' ? null : (
                <RailPanel
                  title={panel === 'chords' ? keyHead : t(`chordPlayer.rail.${panel}`)}
                  onFold={() => onPanel('none')}
                >
                  {panel === 'chords' ? (
                    <KeyChords chords={tiles} onAdd={addKeyChord} />
                  ) : panel === 'styles' ? (
                    <StyleRows book={book} value={style.id} onChoose={chooseStyle} />
                  ) : panel === 'arranger' ? (
                    <>
                      <FollowRow />
                      {arrangerOn ? arrangerStrip('full', 'panel') : null}
                    </>
                  ) : (
                    <ChartBody hand={hand} show={show} onShow={onShow} />
                  )}
                </RailPanel>
              )
            }
            foot={
              <>
                <RailButton
                  label={t('chordPlayer.rail.search')}
                  icon={Search}
                  tip={t('common:shortcutTip', { label: t('chordPlayer.rail.search'), keys: '⌘K' })}
                  onClick={() => palette.open()}
                />
                <RailButton
                  label={t('chordPlayer.rail.shortcuts')}
                  icon={Keyboard}
                  tip={t('common:shortcutTip', {
                    label: t('chordPlayer.rail.shortcuts'),
                    keys: '?',
                  })}
                  onClick={openShortcuts}
                />
              </>
            }
          >
            {RAIL.map((each) => (
              <RailButton
                key={each.panel}
                label={t(`chordPlayer.rail.${each.panel}`)}
                icon={each.icon}
                value={each.panel}
                onClick={() => onPanel(panel === each.panel ? 'none' : each.panel)}
              />
            ))}
          </Rail>
        ) : null}
        <div className="flex min-h-0 min-w-0 flex-1 flex-col">
          <div
            {...CHART_HOOK.on()}
            ref={chartBox}
            className={cn(
              'flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto *:shrink-0',
              laptop ? 'px-10 pt-2.5 pb-6' : 'px-4 pt-4 pb-6',
              arrangerFloats && 'pb-[calc(var(--over-docked)+32px)]',
            )}
          >
            {laptop ? null : (
              <div className="flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-2">
                <h1 className="contents font-sans font-normal tracking-normal">
                  <ActionMenu
                    label={t('chordPlayer.sheets.menu')}
                    wide
                    render={
                      <button
                        type="button"
                        aria-label={t('chordPlayer.sheets.open', { name, state })}
                        className="-my-2 min-h-11 min-w-0 rounded-control py-2 text-left text-foreground"
                      />
                    }
                    trigger={
                      <span className="line-clamp-2 large-text:line-clamp-3 font-sans text-2xl/7 font-semibold text-balance large-text:text-[7vw]/tight">
                        <NameRun name={name} chevron="ml-1 align-[1px]" />
                      </span>
                    }
                    actions={[...sheetActs, saveAsAct, ...draftActs]}
                  />
                </h1>
                <span
                  className={cn(
                    'flex shrink-0 items-center gap-2 text-footnote font-semibold',
                    hand.draft ? 'text-honey-ink' : 'text-muted-foreground',
                  )}
                >
                  {!hand.draft && online.live ? (
                    <span aria-hidden className="size-2 rounded-pill bg-learned" />
                  ) : null}
                  {state}
                </span>
              </div>
            )}
            {show === 'sheet' ? (
              <ChordSheetScore
                sheet={shown}
                style={style}
                styleName={styleName}
                block={prefs.voicing === 'block'}
                headings={sectionHeadings}
                playing={playing}
                lit={lit}
                beat={beat}
                onPlayFrom={band.playFrom}
                onChords={() => onShow('chords')}
                sheetMusic={sheetMusic}
              />
            ) : null}
            {show === 'sheet' ? null : (
              <SortableContext items={sectionIds} strategy={verticalListSortingStrategy}>
                {shown.sections.map((section, index) => (
                  <SheetSection
                    key={sectionIds[index]}
                    section={section}
                    index={index}
                    musicKey={shown.key}
                    meter={meter}
                    names={prefs.names}
                    lit={lit?.section === index ? lit.index : null}
                    beat={lit?.section === index ? beat : null}
                    tag={prefs.follow ? marksLine(section.marks, t, list) : null}
                    onTag={setTagged}
                    selected={!lit && picked?.section === index ? picked.index : null}
                    variations={variations.length}
                    layout={layout}
                    acts={acts}
                    onOpen={setOpened}
                    onChange={changeSection}
                    onDelete={deleteSection}
                  />
                ))}
              </SortableContext>
            )}
            {show === 'chords' && shown.sections.length < MOST_SECTIONS ? (
              <div className="card overflow-hidden">
                <button
                  type="button"
                  onClick={() => hand.edit((sheet) => addSection(sheet))}
                  className="flex min-h-14 w-full items-center gap-3 px-4 text-left text-base font-semibold text-link transition-colors duration-quick hover:duration-0 ease-out hover:bg-muted/60 focus-visible:-outline-offset-3"
                >
                  <span
                    aria-hidden
                    className="grid size-9 shrink-0 place-items-center rounded-pill bg-muted"
                  >
                    <Plus className="size-5" strokeWidth={2.2} />
                  </span>
                  {t('chordPlayer.addSection')}
                </button>
              </div>
            ) : null}
            {dialog !== null && !laptop ? <div aria-hidden className="h-[70dvh]" /> : null}
          </div>
          <div ref={setFoot} className="shrink-0">
            {arrangerOn && laptop && panel !== 'arranger' ? (
              <div className="flex shrink-0 justify-center px-4 pb-3">
                <div className="w-full max-w-140">{arrangerStrip('compact', 'dock')}</div>
              </div>
            ) : null}
            {arrangerFloats && dialog === null && opened === null && tagged === null ? (
              <div className="relative z-30 h-0 shrink-0">
                <div ref={setOver} className="absolute inset-x-4 bottom-2">
                  {arrangerStrip('full', 'phone')}
                </div>
              </div>
            ) : null}
            {arrangerOn && !laptop && !side ? (
              <div
                className={cn(
                  'mx-4 my-2 shrink-0 sm:mx-auto sm:w-full sm:max-w-140',
                  phoneArranger === 'minimized' && 'flex',
                )}
              >
                {arrangerStrip(phoneArranger, 'phone')}
              </div>
            ) : null}
            {keysShown ? (
              <div
                className={cn(
                  'shrink-0 overflow-hidden shadow-[0_-1px_0_var(--color-border)]',
                  standsOnKeys && 'relative z-60',
                )}
              >
                <LiveKeyboard
                  range={widerThanPhone ? CHORD_PLAYER_LAPTOP_KEYS : CHORD_PLAYER_KEYS}
                  marks={shownKeys.marks}
                  inView={rangeOf(shownKeys.keys)}
                  sound={shownSounding}
                  spotlight
                  fitInView
                  height={KEYS_PX[laptop ? 'laptop' : side ? 'side' : 'phone']}
                  spacePedal={false}
                />
              </div>
            ) : null}
          </div>
        </div>
      </div>
      <DragOverlay dropAnimation={reduced ? null : DROP_ANIMATION}>
        {heldKey ? (
          <ChordFace chord={heldKey} musicKey={shown.key} names={prefs.names} />
        ) : heldChord ? (
          <ChordFace chord={heldChord.chord} musicKey={shown.key} names={prefs.names} />
        ) : heldSection ? (
          <div className="flex min-h-14 items-center gap-3 card px-4 elevation-3">
            <span className="font-semibold">{sectionKindName(heldSection.kind, locale)}</span>
            <span className="text-sm text-muted-foreground tabular-nums">
              {t('chordPlayer.bars', { count: sectionBars(heldSection, meter).length })}
            </span>
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  )

  const pop = (which: Popped) => ({
    open: popped === which,
    onOpenChange: (open: boolean) => setPopped(open ? which : null),
    sideOffset: 20,
    collisionAvoidance: UNDER_THE_BAND,
  })
  const keysLabel = t('common:pianoKeys')

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <input
        ref={chartPicker}
        type="file"
        accept={`${dotExtension(FILE_FORMATS.text)},${mediaType(FILE_FORMATS.text)}`}
        hidden
        tabIndex={-1}
        onChange={(event) => {
          const [file] = event.target.files ?? []
          event.target.value = ''
          if (file) void importChart(file)
        }}
      />
      {laptop ? (
        <Band label={t('pages.chordPlayer')}>
          <BandClose />
          <h1 className="contents font-sans font-normal tracking-normal">
            <ActionMenu
              label={t('chordPlayer.sheets.menu')}
              wide
              render={
                <button
                  type="button"
                  aria-label={t('chordPlayer.sheets.open', { name, state })}
                  className="flex min-h-12 max-w-80 min-w-30 shrink cursor-pointer items-center gap-2 rounded-control py-0.5 pr-2 pl-3 text-left text-on-band hover:bg-on-band/10 focus-visible:-outline-offset-3 data-popup-open:bg-on-band/14"
                />
              }
              trigger={
                <>
                  <span className="flex min-w-0 flex-col">
                    <span className="line-clamp-2 font-sans text-lg/5 font-semibold">
                      <NameRun name={name} chevron="ml-1 align-[-2px] text-on-band-soft" />
                    </span>{' '}
                    <span className="text-footnote/4 whitespace-nowrap text-on-band-soft">
                      {state}
                    </span>
                  </span>
                </>
              }
              actions={[...sheetActs, saveAsAct, ...fileActs, ...draftActs]}
            />
          </h1>
          <BandTransport
            keys={{ play: { key: ' ' } }}
            playing={playing}
            playLabel={playLabel}
            canPlay={hasChords}
            onStart={toStart}
            onPlay={toggle}
            options={
              <PanelPopover
                title={t('common:playbackOptions')}
                {...pop('options')}
                trigger={<BandOptions open={popped === 'options'} />}
                align="start"
                className="w-80"
              >
                <div className="flex flex-col gap-6">
                  <PlaybackBody hand={hand} />
                  <AudioBody hand={hand} style={style} />
                </div>
              </PanelPopover>
            }
            metronome={metronome}
            metronomeLabel={t(`chordPlayer.metronome.${metronome ? 'on' : 'off'}`)}
            onMetronome={toggleMetronome}
            loop={band.looped !== null}
            loopLabel={loopLabel}
            onLoop={toggleLoop}
          >
            <PanelPopover
              title={t('chordPlayer.playback.key')}
              {...pop('key')}
              trigger={
                <BandPill
                  label={t('chordPlayer.playback.key')}
                  value={keyName(shown.key)}
                  aria-expanded={popped === 'key'}
                />
              }
              align="start"
              className="w-80"
            >
              <KeyBody hand={hand} />
            </PanelPopover>
            <PanelPopover
              title={t('chordPlayer.tempo')}
              {...pop('tempo')}
              trigger={
                <BandPill
                  label={t('chordPlayer.tempo')}
                  value={t('chordPlayer.bpm', { count: tempo })}
                  aria-expanded={popped === 'tempo'}
                />
              }
              align="start"
              className="w-80"
            >
              <TempoBody hand={hand} />
            </PanelPopover>
            <PanelPopover
              title={t('chordPlayer.style')}
              {...pop('style')}
              trigger={
                <BandPill
                  label={t('chordPlayer.style')}
                  value={styleName}
                  aria-expanded={popped === 'style'}
                />
              }
              align="start"
              className="w-80"
            >
              <StyleRows
                book={book}
                value={style.id}
                onChoose={(chosen) => {
                  setPopped(null)
                  chooseStyle(chosen)
                }}
              />
            </PanelPopover>
            <PanelPopover
              title={t('chordPlayer.settings.midi')}
              {...pop('midi')}
              trigger={
                <BandButton
                  label={t('common:midi.label')}
                  open={popped === 'midi'}
                  aria-haspopup="dialog"
                >
                  <Cable aria-hidden className="size-5" strokeWidth={2} />
                </BandButton>
              }
              align="start"
              className="w-90"
            >
              <MidiBody surface="band" />
            </PanelPopover>
          </BandTransport>
          <span className="flex-1" />
          <BandButton label={t('chordPlayer.undo')} disabled={!hand.canUndo} onClick={hand.undo}>
            <Undo2 aria-hidden className="size-5" strokeWidth={2} />
          </BandButton>
          <BandButton
            label={keysLabel}
            open={keysShown}
            aria-pressed={keysShown}
            onClick={() => onKeys(!keysShown)}
          >
            <KeysIcon aria-hidden className="size-5" />
          </BandButton>
        </Band>
      ) : (
        <PhoneBand label={t('pages.chordPlayer')}>
          <PhoneTransport
            playing={playing}
            playLabel={playLabel}
            canPlay={hasChords}
            onStart={toStart}
            onPlay={toggle}
            loop={band.looped !== null}
            loopLabel={loopLabel}
            onLoop={toggleLoop}
            optionsOpen={page === 'repeats'}
            onOptions={() => setPage('repeats')}
          />
          {arrangerInHeader ? (
            <div className="mx-2 min-w-0 flex-1 [&_[role=toolbar]]:h-12 [&_[role=toolbar]]:shadow-none">
              {arrangerStrip(phoneArranger, 'header')}
            </div>
          ) : null}
          <PhoneBandButton
            label={keysLabel}
            on={keysShown}
            end
            aria-pressed={keysShown}
            onClick={() => onKeys(!keysShown)}
          >
            <KeysIcon aria-hidden className="size-6" />
          </PhoneBandButton>
          <PhoneMenu
            page={page}
            onPage={setPage}
            name={name}
            rows={{
              styleName,
              keyName: keyName(shown.key),
              tempo: t('chordPlayer.bpm', { count: tempo }),
              chart:
                show === 'sheet'
                  ? t('chordPlayer.settings.shows.sheet')
                  : t(`chordPlayer.settings.names.${prefs.names}`),
            }}
            fileActs={fileActs.filter((act) => !act.hidden)}
            bodies={{
              style: (
                <StyleRows
                  book={book}
                  value={style.id}
                  onChoose={(chosen) => {
                    setPage(null)
                    chooseStyle(chosen)
                  }}
                />
              ),
              key: <KeyBody hand={hand} />,
              tempo: <TempoBody hand={hand} />,
              repeats: (
                <div className="flex flex-col gap-6">
                  <PlaybackBody hand={hand} metronome />
                  <AudioBody hand={hand} style={style} />
                </div>
              ),
              chart: <ChartBody hand={hand} show={show} onShow={onShow} />,
              midi: <MidiBody follow />,
              export: (
                <Group label={t('chordPlayer.exportMenu.label')}>
                  {(
                    [
                      ['midi', exportMidi],
                      ['chart', exportChart],
                      ['audio', () => void exportAudio()],
                    ] as const
                  ).map(([key, run]) => (
                    <Row
                      key={key}
                      title={t(`chordPlayer.exportMenu.${key}`)}
                      onClick={() => {
                        setPage(null)
                        run()
                      }}
                    />
                  ))}
                </Group>
              ),
            }}
          />
        </PhoneBand>
      )}
      {chart}
      {printed
        ? songPrint({
            title: name,
            performance: printed,
            tempo: tempo,
            ...(printedName ? { chartName: printedName } : {}),
            headings: sectionHeadings,
            onDone: () => setPrinting(false),
          })
        : null}

      {dialog && dialogChord ? (
        <ChordDialog
          open
          {...(standsOnKeys ? { floor: KEYS_PX[side ? 'side' : 'phone'] } : {})}
          onOpenChange={(open) => (open ? null : setDialog(null))}
          aside={dialog.aside}
          chord={dialogChord.chord}
          beats={dialogChord.beats}
          wrong={dialogBar}
          musicKey={shown.key}
          typed={dialog.typed}
          onChord={(chord) => {
            inSection(dialog.place.section, (each) => setChord(each, dialog.place.index, chord))
            hear(chord)
          }}
          onBeats={(beats) => acts.resize(dialog.place, beats)}
          onPlayFrom={() => {
            setDialog(null)
            band.playFrom(dialog.place)
          }}
          onDuplicate={() => {
            inSection(dialog.place.section, (each) => duplicateChord(each, dialog.place.index))
            setDialog(null)
          }}
          onRemove={() => acts.remove(dialog.place)}
        />
      ) : null}
      {opened !== null && openedSection ? (
        <SectionSheet
          open
          onOpenChange={(open) => (open ? null : setOpened(null))}
          section={openedSection}
          canDuplicate={shown.sections.length < MOST_SECTIONS}
          onChange={(change) => inSection(opened, (each) => ({ ...each, ...change }))}
          onDuplicate={() => {
            hand.edit((sheet) => duplicateSection(sheet, opened))
            setOpened(null)
            say(t('chordPlayer.sectionDuplicated'))
          }}
        />
      ) : null}
      {tagged !== null && shown.sections[tagged] ? (
        <ArrangerSheet
          open
          onOpenChange={(open) => (open ? null : setTagged(null))}
          name={sectionKindName(shown.sections[tagged].kind, locale)}
          marks={shown.sections[tagged].marks}
          repeats={shown.sections[tagged].repeats}
          first={tagged === 0}
          last={tagged === shown.sections.length - 1}
          onChange={(marks) => inSection(tagged, (each) => ({ ...each, marks }))}
        />
      ) : null}
      <LibrarySheet
        laptop={laptop}
        open={library}
        onOpenChange={setLibrary}
        current={sheetId}
        minor={shown.key.minor}
        onOpenSaved={(sheet) => {
          setLibrary(false)
          routes.openSheet(sheet.id)
        }}
        onSaveAs={() => {
          setLibrary(false)
          onSaveAs()
        }}
        onOpenSong={(song) => {
          setLibrary(false)
          routes.openSong(song)
        }}
        onOpenProgression={(progression) => {
          setLibrary(false)
          const minor = progressionMode(progression, shown.key.minor)
          routes.openLine(
            parseNumerals(progressionParam(progression, minor)) ?? [],
            minor,
            localText(progression.name, locale),
          )
        }}
      />
      <CountInBeat count={band.counting} />
    </div>
  )
}

function NameRun({ name, chevron }: { name: string; chevron: string }) {
  const cut = name.lastIndexOf(' ') + 1
  return (
    <>
      {name.slice(0, cut)}
      <span className="whitespace-nowrap">
        {name.slice(cut)}
        <ChevronGlyph className={cn('inline-block', chevron)} />
      </span>
    </>
  )
}

function ChevronGlyph({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={cn('size-4 shrink-0 text-muted-foreground', className)}
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  )
}
