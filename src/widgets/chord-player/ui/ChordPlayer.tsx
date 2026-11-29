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
import { useMemo, useRef, useState, type ComponentProps } from 'react'
import { useTranslation } from 'react-i18next'
import {
  selectSaved,
  useChordSheets,
  useChordSheetsStoreApi,
  type ChordSheetSong,
} from '@/entities/chord-sheet'
import { styleBook, styleVariations, usePatternBook, type Style } from '@/entities/pattern'
import { OWN_PROGRESSION_NAME_MAX, usePracticeLibraryStoreApi } from '@/entities/practice-library'
import { libraryParam, progressionMode } from '@/entities/progression-library'
import { selectChordPlayer, useSettings } from '@/entities/settings'
import { LiveKeyboard } from '@/features/live-keyboard'
import { discardDraft, restoreDraft, saveDraft } from '@/features/manage-chord-sheets'
import { saveProgression } from '@/features/manage-practice-library'
import { saveOnline } from '@/features/share-chord-sheet'
import { useOpenShortcuts } from '@/features/shortcuts-help'
import { localText, useKeyName, useLocale } from '@/shared/i18n'
import {
  cn,
  downloadFile,
  fileTitle,
  LANDSCAPE_PHONE,
  LAPTOP,
  midiFileName,
  REDUCED_MOTION,
  useDragSensors,
  useElementSize,
  useLatestCallback,
  useMediaQuery,
  useRootSize,
} from '@/shared/lib'
import {
  addSection,
  arrange,
  duplicateChord,
  duplicateSection,
  insertChord,
  moveChordAcross,
  moveSection,
  MOST_SECTIONS,
  NO_MARKS,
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
  readChordSymbol,
  rootsInCapitals,
  type Chord,
  type Numeral,
} from '@/shared/lib/music'
import { useLiveVoice } from '@/shared/lib/services'
import { modifierCaps, useShortcuts, useShortcutsPlatform } from '@/shared/lib/shortcuts'
import { useSearchPalette } from '@/widgets/search-palette'
import { SongPrint } from '@/widgets/song-print'
import {
  ActionMenu,
  Band,
  BandButton,
  BandClose,
  BandOptions,
  BandPill,
  BandTransport,
  CountInBeat,
  KeysIcon,
  PanelPopover,
  PhoneBand,
  PhoneBandButton,
  PhoneTransport,
  Rail,
  RailButton,
  RailPanel,
  RowButton,
  say,
  sayUndo,
  sayWhile,
  SettingsGroup,
  type MenuAction,
} from '@/shared/ui'
import { boxName } from '../model/box-name'
import { useServices } from '@/shared/lib/services'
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
import type { ChordSheetInHand } from '../model/use-chord-sheet'
import { useOnlineSheet } from '../model/use-online-sheet'
import type { ChordPanel } from '../model/view'
import { ArrangerSheet } from './ArrangerSheet'
import { ArrangerStrip, type GenosSize } from './ArrangerStrip'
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
import { SheetSection } from './SheetSection'
import { PhoneMenu, type PhonePage } from './PhoneMenu'
import { useRecentSheets } from './use-recent-sheets'

/** The keys that lift and drop a chord or a section: Space, as a list's, and Enter to drop. */
const SHEET_KEYS = { start: ['Space'], cancel: ['Escape'], end: ['Space', 'Enter'] }
/** How a dropped tile settles into its place: the app's one ease-out (DESIGN.md, Motion). */
const DROP_ANIMATION = { duration: 200, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }

/**
 * What a drop may land on (memory-palaces' `useSortableBlock`): only what the thing in hand may land
 * among (a section among the sections, a chord among its own section's), the one under the pointer
 * first, else the nearest.
 */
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

/** Where the Chord player's links go: a saved sheet opened, the sheet in hand, a progression put in hand. */
export interface ChordPlayerRoutes {
  /** One of My chord sheets opened (its id), or the sheet in hand (none). */
  openSheet(id: string | undefined): void
  /** A progression from the library put in hand as one Verse: its numerals, in a major or minor key. */
  openLine(numerals: readonly Numeral[], minor: boolean, name: string): void
  /** A song from the library put in hand, its sheet and tempo. */
  openSong(song: ChordSheetSong): void
  /** A chart read from a file put in hand, under its title (else the file's name), at its tempo. */
  openChart(chart: ReadChart, name: string): void
}

/** Every chord of the sheet as a numeral in its key, or null where one is not (the Player's line). */
function sheetNumerals(sheet: ChordSheet): Numeral[] | null {
  const numerals = sheet.sections.flatMap((section) =>
    sectionChords(section).map(({ chord }) => numeralOf(chord, sheet.key)),
  )
  const known = numerals.filter((numeral) => numeral !== null)
  return numerals.length > 0 && known.length === numerals.length ? known : null
}

/** A band popover open on a laptop. */
type Popped = 'options' | 'key' | 'tempo' | 'style' | 'midi'

/** A band's popover never leaves the band's foot: on a short screen it scrolls in the room below. */
const UNDER_THE_BAND: ComponentProps<typeof PanelPopover>['collisionAvoidance'] = { side: 'none' }

/** The rail's places, in its order, with their glyphs. */
const RAIL: readonly {
  readonly panel: Exclude<ChordPanel, 'none'>
  readonly icon: typeof Music
}[] = [
  { panel: 'chords', icon: Music },
  { panel: 'styles', icon: Drum },
  { panel: 'genos', icon: KeyboardMusic },
  { panel: 'chart', icon: FileText },
]

/**
 * The Chord player (canvas R77, `r58_chordplayer.py`): a screen of its own, in the Player's model.
 * On a laptop the dark band (✕; the sheet's name with Live, Draft or Saved under it, its menu of the
 * recent sheets and the file's acts; the transport: Go to start, Play with Playback options under ▾,
 * the metronome, Loop for the section; the sheet's Key, Tempo and Style as pills, each a popover; MIDI;
 * Undo and the keys at its end), under it the rail of Chords, Styles, Genos, Audio and Chart with the
 * panel open beside it (« folds it), and the chart taking the rest, the keys docked under it. While a
 * Genos is followed and another panel is open, its compact row docks over the keys. On a phone Flat's
 * header (←, the transport, the keys, ☰), the chart under it with its name, the Genos over the keys;
 * ☰ lists the sheet's places, each a page with ←, then its file acts. One drag context holds the
 * sections, their chords and the key's chords (memory-palaces' fix): a mouse moves a thing after 8px, a
 * finger after a quarter-second hold, the keys after Space.
 */

/**
 * The chord the keys show while stopped when none is picked: the first, as a wash, waiting (the board's
 * keys: "a wash while it waits and full while it sounds").
 */
const FIRST_CHORD: BoxPlace = { section: 0, index: 0 }
/** The foot's height, which the toasts stand clear of. */
const FOOT = { block: '--docked' }
/** The Genos in full floating over a phone's chart on its side: its height, which the chart's end and a toast clear. */
const OVER = { block: '--over-docked' }
/** How long a chord changed in its sheet sounds: a beat at 80. */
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
  onNew,
  onSaveAs,
  onShare,
}: {
  hand: ChordSheetInHand
  /** One of My chord sheets (`?sheet=`), or none: the sheet in hand. */
  sheetId: string | undefined
  /** Its name: a saved sheet's, or "New chord sheet". */
  name: string
  routes: ChordPlayerRoutes
  /** The rail's panel open on a laptop (`?panel=`). */
  panel: ChordPanel
  onPanel(panel: ChordPanel): void
  /** The keys docked under the chart (`?keys=off` hides them). */
  keysShown: boolean
  onKeys(shown: boolean): void
  /** New sheet, from the sheet's name. */
  onNew(): void
  /** Save as my chord sheet…: the sheet in hand named and kept. */
  onSaveAs(): void
  /** Share…: live sharing with its options. */
  onShare(): void
}) {
  const navigate = useNavigate()
  const palette = useSearchPalette()
  const openShortcuts = useOpenShortcuts()
  const sheets = useChordSheetsStoreApi()
  const { t } = useTranslation(['practice', 'common', 'player'])
  const { audio } = useServices()
  const making = useRef(false)
  const locale = useLocale()
  const keyName = useKeyName()
  const patterns = usePatternBook()
  const book = useMemo(() => styleBook(patterns), [patterns])
  const prefs = useSettings(selectChordPlayer)
  const laptop = useMediaQuery(LAPTOP)
  const widerThanPhone = useMediaQuery(WIDER_THAN_PHONE)
  const side = useMediaQuery(LANDSCAPE_PHONE)
  const { shown, entry } = hand
  const style = book.get(entry.style)
  const variations = styleVariations(style)
  // Play leads: alone, or a Genos followed (it plays the style), or the app's band standing in for one.
  const band = useArrangerPlay({
    sheet: shown,
    style,
    tempo: entry.tempo,
    settings: entry.settings,
    block: prefs.voicing === 'block',
    follow: prefs.follow,
    styleName: localText(style.name, locale),
  })
  const { playing, lit: ownLit, beat: ownBeat } = band
  // Shared live: what this copy plays goes out; while it is stopped, the chord another copy plays lights.
  const online = useOnlineSheet(sheetId, playing ? ownLit : null, playing ? ownBeat : null)
  const theirs = playing ? null : online.remote
  const lit = theirs ? { section: theirs.section, index: theirs.index } : ownLit
  const beat = theirs ? theirs.beat : ownBeat
  const link = useChordSheets(selectSaved(sheetId))?.online ?? null
  const chordShare = useChordShare()
  /** The screen's foot (the Genos row and the keys): its height is `--docked`, so a toast stands over it. */
  const [foot, setFoot] = useState<HTMLDivElement | null>(null)
  useRootSize(foot, FOOT)
  const [over, setOver] = useState<HTMLDivElement | null>(null)
  useRootSize(over, OVER)
  /** The section whose arranger sheet is open. */
  const [tagged, setTagged] = useState<number | null>(null)
  const [dialog, setDialog] = useState<{
    place: BoxPlace
    aside: 'start' | 'end'
    typed?: string
  } | null>(null)
  // On a phone the chord's sheet stands on the keys, so its chord stays in sight as it changes.
  const standsOnKeys = keysShown && !laptop && dialog !== null
  /** The chord selected by a tap: Play starts from it (Musicca's). */
  const [picked, setPicked] = useState<BoxPlace | null>(null)
  // The selection follows the chord this copy plays (Musicca's): the chord Play started from lets go
  // of it, and on Stop it stays on the last chord played, where Play goes on from.
  if (playing && ownLit && (ownLit.section !== picked?.section || ownLit.index !== picked.index))
    setPicked(ownLit)
  const [inHand, setInHand] = useState<string | null>(null)
  const reduced = useMediaQuery(REDUCED_MOTION)
  const [library, setLibrary] = useState(false)
  /** The section whose sheet is open. */
  const [opened, setOpened] = useState<number | null>(null)
  const [popped, setPopped] = useState<Popped | null>(null)
  const [page, setPage] = useState<PhonePage | null>(null)
  /** The phone's Genos row: Compact, Full or Minimized, as its own buttons set it. */
  const [phoneGenos, setPhoneGenos] = useState<GenosSize>('compact')
  const meter = shown.meter
  // One set of columns for the whole chart, measured on its scroller: every section's bar lines on one line.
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
  /** The keys' chord: the one sounding, else the one picked, else the first, waiting. */
  const shownKeys = litKeys(chordAt(lit ?? picked ?? FIRST_CHORD)?.chord)
  /** The chord sounding (here or in another copy) is in full; through a count-in and stopped it waits. */
  const sounds = lit !== null
  const shownSounding = useMemo(() => new Set(sounds ? shownKeys.keys : []), [sounds, shownKeys])
  // A chord changed in its sheet sounds once, as its keys show it (Chordify's chord sheet plays the
  // chord), while the band is stopped: playing, the band sounds it in its time.
  const voice = useLiveVoice()
  const hear = (chord: Chord) => {
    if (playing) return
    const { keys } = litKeys(chord)
    const [first] = keys
    if (first === undefined) return
    voice.down(first, keys)
    window.setTimeout(() => voice.up(first), HEARD_MS)
  }
  /** A change made at once, said in its toast with Undo (a loss that can be undone, CLAUDE.md). */
  const undoable = (message: string) => sayUndo(message, hand.undo)
  const openAt = useLatestCallback((place: BoxPlace, typed?: string) => {
    setPicked(place)
    // On a phone on its side the sheet takes the half away from the chord, which stays in sight.
    const box = document
      .querySelector(`[data-place="${place.section}-${place.index}"]`)
      ?.getBoundingClientRect()
    const aside = box && box.left + box.width / 2 < window.innerWidth / 2 ? 'end' : 'start'
    setDialog(typed === undefined ? { place, aside } : { place, aside, typed })
    // The letter typed is a readable symbol already (G is G major): taken at once, as each later one is.
    const read = typed === undefined ? null : readChordSymbol(rootsInCapitals(typed))
    const held = shown.sections[place.section]
    const now = held ? sectionChords(held)[place.index]?.chord : undefined
    if (read) {
      // A chord the + just added from the letter is that chord already: nothing more for Undo.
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
    // A letter typed on the + adds its chord, one step for Undo; else the last chord again, or the key's.
    const read = typed === undefined ? null : readChordSymbol(rootsInCapitals(typed))
    const last = read ??
      chords.at(-1)?.chord ?? {
        root: shown.key.tonic,
        quality: shown.key.minor ? 'min' : 'maj',
      }
    inSection(section, (each) => insertChord(each, sectionChords(each).length, last, meter))
    setPicked({ section, index: chords.length })
  })
  /** Space on a chord: playing, it stops; stopped, it plays from that chord (Space plays, one key one act). */
  const playAt = useLatestCallback((place: BoxPlace) => {
    if (playing) return band.toggle()
    setPicked(place)
    band.toggle(place)
  })
  /** Alt with ← or →: the chord a place before or after, across a section's edge into the next. */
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
    // The focus goes with the chord, as a grid's moved cell keeps it.
    requestAnimationFrame(() =>
      document.querySelector<HTMLElement>(`[data-place="${to.section}-${to.index}"]`)?.focus(),
    )
  })
  // Held for good, so the sheet's sections and chords render again only for what they show.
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
  /** Go to start: the first chord chosen; playing, it plays on from there. */
  const toStart = () => {
    setPicked(first)
    if (playing) band.playFrom(first)
  }
  /** Loop: the section of the chord chosen (else the one sounding, else the first) again and again. */
  const loopSection = picked?.section ?? lit?.section ?? 0
  const toggleLoop = () => band.setLoop(band.looped === null ? loopSection : null)
  const loopName = (index: number) =>
    t(`chordPlayer.sections.${shown.sections[index]?.kind ?? 'verse'}`)
  /** Loop's words name the section it loops, or will. */
  const loopLabel =
    band.looped !== null
      ? t('chordPlayer.looping', { name: loopName(band.looped) })
      : t('chordPlayer.loop', { name: loopName(loopSection) })
  const metronome = entry.settings.click
  /** A click every beat, on or off (the count-in is Playback options' alone: one home each); the button's crossed state says which. */
  const toggleMetronome = () => hand.setSettings({ click: !metronome })

  // The modifiers as the platform's keyboard prints them (⌥ and ⇧ on a Mac), as the bound combos show.
  const caps = modifierCaps(useShortcutsPlatform())
  useShortcuts(t('chordPlayer.shortcuts.group'), [
    { label: t('chordPlayer.shortcuts.playStop'), combo: { key: ' ' }, run: toggle },
    { label: t('chordPlayer.shortcuts.undo'), combo: { code: 'KeyZ', mod: true }, run: hand.undo },
    {
      label: t('chordPlayer.shortcuts.redo'),
      combo: { code: 'KeyZ', mod: true, shift: true },
      run: hand.redo,
    },
    // A chord's own keys, bound on its tile (`ChordTile`), listed here.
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
  /** A style chosen: its tempo with it, the sheet laid out again in its time where that differs. */
  const chooseStyle = (chosen: Style) => {
    hand.setEntry({ style: chosen.id, tempo: chosen.tempo })
    if (chosen.meter !== hand.sheet.meter) {
      hand.edit((sheet) => relayMeter(sheet, chosen.meter))
      undoable(t('chordPlayer.laidOut', { meter: chosen.meter }))
    }
  }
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
  /** A key's chord tapped: in the chosen chord's place, keeping its length; with none, after the last. */
  const addKeyChord = (chord: (typeof tiles)[number]) => {
    if (picked && chordAt(picked)) {
      inSection(picked.section, (each) => setChord(each, picked.index, chord))
      return
    }
    const last = shown.sections.length - 1
    if (!shown.sections[last]) return
    inSection(last, (each) => insertChord(each, sectionChords(each).length, chord, meter))
  }
  const held = readDragId(inHand)
  const heldChord =
    held?.kind === 'chord' ? chordAt({ section: held.section, index: held.index }) : undefined
  const heldSection = held?.kind === 'section' ? shown.sections[held.section] : undefined
  const heldKey = held?.kind === 'key' ? tiles[held.index] : undefined
  /** A section deleted at once, Undo in its toast (a loss that can be undone, CLAUDE.md). */
  const deleteSection = useLatestCallback((index: number) => {
    const section = shown.sections[index]
    if (!section) return
    setOpened(null)
    hand.edit((sheet) => removeSection(sheet, index))
    undoable(t('chordPlayer.sectionDeleted', { name: t(`chordPlayer.sections.${section.kind}`) }))
  })
  const openedSection = opened === null ? undefined : shown.sections[opened]
  const dialogChord = dialog ? chordAt(dialog.place) : undefined
  /** The dialog chord's bar where it holds other than the time's beats, said in its sheet. */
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

  /** Import chart's file picker, the system's. */
  const chartPicker = useRef<HTMLInputElement>(null)
  const practiceLibrary = usePracticeLibraryStoreApi()
  const styleName = localText(style.name, locale)
  const playLabel = playing ? t('chordPlayer.stop') : t('chordPlayer.play')
  const keyHead = t('chordPlayer.keyChords', { key: keyName(shown.key) })
  /** What the sheet is, under its name: a draft, shared live, saved, or not saved yet. */
  const state = hand.draft
    ? t('chordPlayer.draft.label')
    : online.live
      ? t('chordPlayer.live')
      : sheetId === undefined
        ? t('chordPlayer.unsaved')
        : t('chordPlayer.saved')

  /** The sheet as the band plays it, for a file. */
  const playPlan = () => ({
    sheet: shown,
    style,
    tempo: entry.tempo,
    settings: entry.settings,
    block: prefs.voicing === 'block',
  })
  const exportMidi = () =>
    downloadFile(
      bandMidi(playPlan(), name, {
        piano: t('chordPlayer.settings.piano'),
        bass: t('chordPlayer.settings.bass'),
        drums: t('chordPlayer.settings.drums'),
      }),
      midiFileName(name, entry.tempo),
      'audio/midi',
    )
  // Musicca's Download as audio: the band once through, rendered offline on the instruments it plays.
  const exportAudio = useLatestCallback(async function makeAudio(): Promise<void> {
    // A second press while the first renders makes nothing more: the first file is coming.
    if (making.current) return
    making.current = true
    sayWhile(t('chordPlayer.exportMenu.making'))
    const { sounds, seconds, gain } = bandSounds(playPlan())
    const rendered = await audio
      .bounce(sounds, seconds, gain)
      .catch(() => null)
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
    downloadFile(wavFile(channels, rendered.sampleRate), `${fileTitle(name)}.wav`, 'audio/wav')
    say(t('chordPlayer.exportMenu.made'))
  })
  const exportChart = () =>
    downloadFile(
      new TextEncoder().encode(
        sheetChart(shown, { title: name, tempo: entry.tempo }, (kind) =>
          t(`chordPlayer.sections.${kind}`),
        ),
      ),
      `${fileTitle(name)}.txt`,
      'text/plain;charset=utf-8',
    )
  // Print (the Player's, Chordify's Export to PDF): the chart as written, each section once under its
  // name and times through, as the Player's Grid prints, then its chords as diagrams.
  const [printing, setPrinting] = useState(false)
  const printed = useMemo(
    () =>
      printing
        ? arrange(sheetToChart(shown, writtenOrder(shown)), {
            tonic: shown.key.tonic,
            pattern: patterns.require('block').pattern,
          })
        : null,
    [printing, shown, patterns],
  )
  // Printed as the chart is written: Numerals or Nashville where Written as says so.
  const printedName = useMemo(
    () =>
      prefs.names === 'chords'
        ? undefined
        : (chord: Chord) => boxName(chord, shown.key, prefs.names),
    [prefs.names, shown.key],
  )
  const toProgressions = () => {
    if (!numerals) return
    saveProgression(practiceLibrary, {
      name: name.slice(0, OWN_PROGRESSION_NAME_MAX),
      line: numeralsParam(numerals),
      minor: shown.key.minor,
    })
    say(t('chordPlayer.savedToProgressions'))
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

  /** The recent sheets, the open one checked, then New sheet and All chord sheets (R76). */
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
  /** The file's acts (the board's `_fileacts`): on a laptop in the name's menu, on a phone in ☰. */
  const fileActs: MenuAction[] = [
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
      // A sheet with no chord exports nothing, as it prints nothing.
      hidden: !hasChords,
      onSelect: () => undefined,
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
  /** Save as my chord sheet…, the sheet in hand named, right after the sheets (the board's `_saveasact`). */
  const saveAsAct: MenuAction = {
    key: 'save-as',
    group: 'save-as',
    unnamed: true,
    label: t('chordPlayer.saveAs'),
    hidden: sheetId !== undefined,
    onSelect: onSaveAs,
  }
  /** Save (the draft kept) and Discard draft, last. */
  const draftActs: MenuAction[] = [
    {
      key: 'save-draft',
      label: t('chordPlayer.draft.save'),
      group: 'draft',
      unnamed: true,
      // A view-only link's draft stays here: Save as my chord sheet keeps it.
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
  /** A chart file chosen: read, put in hand, or said to have no chords. */
  const importChart = async (file: File) => {
    const chart = readChart(
      await file.text(),
      (named) =>
        SECTION_KINDS.find(
          (kind) => t(`chordPlayer.sections.${kind}`).toLowerCase() === named.toLowerCase(),
        ) ?? null,
    )
    if (!chart) return say(t('chordPlayer.import.failed', { name: file.name }))
    routes.openChart(chart, chart.title ?? file.name.replace(/\.[^.]+$/, ''))
  }

  const genosOn = prefs.follow
  // On a phone on its side the compact row and the pill stand in the header's free middle, so the chart
  // keeps its rows between the header and the keys; Full floats over the chart's foot, its groups in one
  // row, the keys kept in their place.
  const genosInHeader = genosOn && !laptop && side && phoneGenos !== 'full'
  const genosFloats = genosOn && !laptop && side && phoneGenos === 'full'
  // The arranger's Start/Stop is Play: from the chord picked, as Play starts (owner, 2026-11-28: "doesnt
  // start from where i select but always start from the last two chords", the Intro played in first).
  const arranger = { ...band.panel, toggle }
  const genosStrip = (size: GenosSize, where: 'panel' | 'dock' | 'phone' | 'header') => (
    <ArrangerStrip
      panel={arranger}
      device={band.device}
      size={size}
      wide={where === 'dock' || (where === 'phone' && genosFloats)}
      flat={where === 'panel'}
      noStart={where === 'header'}
      onSize={(next) => {
        if (where === 'phone' || where === 'header') return setPhoneGenos(next)
        // The dock's ⌃ opens the Genos panel in full.
        if (next === 'full') onPanel('genos')
      }}
    />
  )

  const chart = (
    <DndContext
      sensors={sensors}
      collisionDetection={scopedCollision}
      onDragStart={({ active }) => setInHand(String(active.id))}
      onDragEnd={onDrop}
      onDragCancel={() => setInHand(null)}
    >
      {/* A toast centres on the chart (`toast-over`): beside the rail alone, or the rail and its panel. */}
      <div
        data-toast-over={laptop ? (panel === 'none' ? 'rail' : 'panel') : undefined}
        className="flex min-h-0 flex-1 flex-col lg:flex-row"
      >
        {laptop ? (
          <>
            <Rail
              label={t('common:panels')}
              foot={
                <>
                  <RailButton
                    label={t('chordPlayer.rail.search')}
                    icon={Search}
                    tab={false}
                    tip={`${t('chordPlayer.rail.search')} · ⌘K`}
                    onClick={() => palette.open()}
                  />
                  <RailButton
                    label={t('chordPlayer.rail.shortcuts')}
                    icon={Keyboard}
                    tab={false}
                    tip={`${t('chordPlayer.rail.shortcuts')} · ?`}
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
                  selected={panel === each.panel}
                  onClick={() => onPanel(panel === each.panel ? 'none' : each.panel)}
                />
              ))}
            </Rail>
            {panel === 'none' ? null : (
              <RailPanel
                title={panel === 'chords' ? keyHead : t(`chordPlayer.rail.${panel}`)}
                onFold={() => onPanel('none')}
              >
                {panel === 'chords' ? (
                  <KeyChords chords={tiles} onAdd={addKeyChord} />
                ) : panel === 'styles' ? (
                  <StyleRows book={book} value={style.id} onChoose={chooseStyle} />
                ) : panel === 'genos' ? (
                  // Follow first: switched on, the panel appears under it and the switch stays put.
                  <>
                    <FollowRow />
                    {genosOn ? genosStrip('full', 'panel') : null}
                  </>
                ) : (
                  <ChartBody hand={hand} />
                )}
              </RailPanel>
            )}
          </>
        ) : null}
        <div className="flex min-h-0 min-w-0 flex-1 flex-col">
          {/* The chart: the full-screen layout's own main holds it, so it is no second main. */}
          <div
            data-chart
            ref={chartBox}
            className={cn(
              // Its parts keep their height and the chart scrolls: a long chart squeezed Add section's card to nothing.
              'flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto *:shrink-0',
              // The chart's first head on the panel head's line (its row 74 to 118, the titles level), 40 in, as the board's.
              laptop ? 'px-10 pt-2.5 pb-6' : 'px-4 pt-4 pb-6',
              // The Genos in full floats over its foot: its end clears it, 8 under it and the chart's own 24.
              genosFloats && 'pb-[calc(var(--over-docked)+32px)]',
            )}
          >
            {laptop ? null : (
              // The name and its ⌄ one run of text, two lines at most, the ⌄ after its last word; the state beside a
              // name of one line, under a longer one (the row wraps), as the board's.
              <div className="flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-2">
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
                    <h1 className="line-clamp-2 font-sans text-[1.375rem]/7 font-semibold text-balance">
                      <NameRun name={name} chevron="ml-1 align-[1px]" />
                    </h1>
                  }
                  actions={[...sheetActs, saveAsAct, ...draftActs]}
                />
                {/* The board's state beside the name: a draft in honey ink, Live after a grass dot. */}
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
                  tag={prefs.follow ? marksLine(section.marks, t) : null}
                  onTag={setTagged}
                  // While a chord sounds, its ring is the only one.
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
            {/* Add section alone in its card, the kit's ADDCARD: a 56 row, a 36 sand circle with
                its +, the words in the link colour. */}
            {shown.sections.length < MOST_SECTIONS ? (
              <div className="card overflow-hidden">
                <button
                  type="button"
                  onClick={() => hand.edit((sheet) => addSection(sheet))}
                  className="flex min-h-14 w-full items-center gap-3 px-4 text-left text-base font-semibold text-link transition-colors duration-150 ease-out hover:bg-muted/60 focus-visible:-outline-offset-3"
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
            {/* Room under the chart while a chord's sheet rises over it, so the last rows' chords
                come up above the sheet too (`revealChord`); hidden under the sheet, gone with it. */}
            {dialog !== null && !laptop ? <div aria-hidden className="h-[70dvh]" /> : null}
          </div>
          {/* The Genos docked over the keys while another panel is open (the board's GDOCK77); on a
              phone its row stands over the keys always. */}
          <div ref={setFoot} className="shrink-0">
            {genosOn && laptop && panel !== 'genos' ? (
              <div className="flex shrink-0 justify-center px-4 pb-3">
                <div className="w-full max-w-140">{genosStrip('compact', 'dock')}</div>
              </div>
            ) : null}
            {/* Full steps aside while a sheet over the chart is open (a chord's, a section's, its Genos
                marks): under the scrim it cannot be pressed, and it would lie over what the sheet edits. */}
            {genosFloats && dialog === null && opened === null && tagged === null ? (
              <div className="relative z-30 h-0 shrink-0">
                <div ref={setOver} className="absolute inset-x-4 bottom-2">
                  {genosStrip('full', 'phone')}
                </div>
              </div>
            ) : null}
            {genosOn && !laptop && !side ? (
              // Wider than a phone (an iPad upright) the row keeps the dock's 560, centred, nothing stranded.
              <div
                className={cn(
                  'mx-4 my-2 shrink-0 sm:mx-auto sm:w-full sm:max-w-140',
                  phoneGenos === 'minimized' && 'flex',
                )}
              >
                {genosStrip(phoneGenos, 'phone')}
              </div>
            ) : null}
            {keysShown ? (
              <div
                className={cn(
                  'shrink-0 overflow-hidden shadow-[0_-1px_0_var(--color-border)]',
                  // A phone's chord sheet stands on the keys: they stay over its scrim, lit with the chord.
                  standsOnKeys && 'relative z-60',
                )}
              >
                <LiveKeyboard
                  range={widerThanPhone ? CHORD_PLAYER_LAPTOP_KEYS : CHORD_PLAYER_KEYS}
                  marks={shownKeys.marks}
                  // The chord shown is kept in sight: on a narrower laptop the range is wider than the keys.
                  inView={rangeOf(shownKeys.keys)}
                  sound={shownSounding}
                  spotlight
                  fitInView
                  height={KEYS_PX[laptop ? 'laptop' : side ? 'side' : 'phone']}
                  // Space is Play here, as the Player's: the pedal is a MIDI keyboard's.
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
            <span className="font-semibold">{t(`chordPlayer.sections.${heldSection.kind}`)}</span>
            <span className="text-sm text-muted-foreground tabular-nums">
              {t('chordPlayer.bars', { count: sectionBars(heldSection, meter).length })}
            </span>
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  )

  // A band's popover stands 8 under the band (the board's POPOVER at 72), its 40 trigger 12 above the band's foot.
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
        accept=".txt,text/plain"
        hidden
        tabIndex={-1}
        onChange={(event) => {
          const [file] = event.target.files ?? []
          // Cleared, so the same file chosen again is read again.
          event.target.value = ''
          if (file) void importChart(file)
        }}
      />
      {laptop ? (
        <Band label={t('pages.chordPlayer')}>
          <BandClose />
          <ActionMenu
            label={t('chordPlayer.sheets.menu')}
            wide
            render={
              <button
                type="button"
                aria-label={t('chordPlayer.sheets.open', { name, state })}
                className="flex min-h-12 max-w-80 min-w-30 shrink cursor-pointer items-center gap-2 rounded-control py-0.5 pr-2 pl-3 text-left text-on-band hover:bg-on-band/10 data-popup-open:bg-on-band/14"
              />
            }
            trigger={
              <>
                <span className="flex min-w-0 flex-col">
                  {/* Two lines before an ellipsis, as the phone's name (a narrow band, 1024, cut it to one); the ⌄
                      after the last word, so a wrapped name keeps it beside its words. */}
                  <h1 className="line-clamp-2 font-sans text-[1.0625rem]/5 font-semibold">
                    <NameRun name={name} chevron="ml-1 align-[-2px] text-on-band-soft" />
                  </h1>{' '}
                  <span className="text-[0.8125rem]/4 whitespace-nowrap text-on-band-soft">
                    {state}
                  </span>
                </span>
              </>
            }
            actions={[...sheetActs, saveAsAct, ...fileActs, ...draftActs]}
          />
          <BandTransport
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
                {/* What plays and how it sounds, in one place: the sound is no rail place of its own. */}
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
                  aria-label={`${keyName(shown.key)}, ${t('chordPlayer.playback.key')}`}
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
                  value={t('chordPlayer.bpm', { count: entry.tempo })}
                  aria-label={`${t('chordPlayer.bpm', { count: entry.tempo })}, ${t('chordPlayer.tempo')}`}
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
                  aria-label={`${styleName}, ${t('chordPlayer.style')}`}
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
              <MidiBody />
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
          {genosInHeader ? (
            <div className="mx-2 min-w-0 flex-1 [&_[role=toolbar]]:h-12 [&_[role=toolbar]]:shadow-none">
              {genosStrip(phoneGenos, 'header')}
            </div>
          ) : null}
          <PhoneBandButton
            label={keysLabel}
            on={keysShown}
            className="min-[440px]:ml-auto"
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
              tempo: t('chordPlayer.bpm', { count: entry.tempo }),
              chart: t(`chordPlayer.settings.names.${prefs.names}`),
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
              chart: <ChartBody hand={hand} />,
              midi: <MidiBody follow />,
              export: (
                <SettingsGroup flush>
                  {/* A format chosen, the file is made and ☰ closes, as the laptop's menu does. */}
                  <RowButton
                    title={t('chordPlayer.exportMenu.midi')}
                    onClick={() => {
                      setPage(null)
                      exportMidi()
                    }}
                  />
                  <RowButton
                    title={t('chordPlayer.exportMenu.chart')}
                    onClick={() => {
                      setPage(null)
                      exportChart()
                    }}
                  />
                  <RowButton
                    title={t('chordPlayer.exportMenu.audio')}
                    onClick={() => {
                      setPage(null)
                      void exportAudio()
                    }}
                  />
                </SettingsGroup>
              ),
            }}
          />
        </PhoneBand>
      )}
      {chart}
      {printed ? (
        <SongPrint
          view="grid"
          title={name}
          performance={printed}
          tempo={entry.tempo}
          {...(printedName ? { chartName: printedName } : {})}
          headings={shown.sections.map(
            (section) =>
              t(`chordPlayer.sections.${section.kind}`) +
              (section.repeats === 1 ? '' : ` ×${section.repeats}`),
          )}
          onDone={() => setPrinting(false)}
        />
      ) : null}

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
            // The copy lands after the section, often out of sight on a phone: said, as the board's.
            say(t('chordPlayer.sectionDuplicated'))
          }}
        />
      ) : null}
      {tagged !== null && shown.sections[tagged] ? (
        <ArrangerSheet
          open
          onOpenChange={(open) => (open ? null : setTagged(null))}
          name={t(`chordPlayer.sections.${shown.sections[tagged]?.kind ?? 'verse'}`)}
          marks={shown.sections[tagged]?.marks ?? NO_MARKS}
          repeats={shown.sections[tagged]?.repeats ?? 1}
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
            parseNumerals(libraryParam(progression, minor)) ?? [],
            minor,
            localText(progression.name, locale),
          )
        }}
      />
      {/* The count-in's beats left, large over the screen, as the Player's Listen counts in. */}
      <CountInBeat count={band.counting} />
    </div>
  )
}

/** A menu's chevron after a name. */
/** A sheet's name with its menu's ⌄ held to the last word, so a wrapped name never leaves the ⌄ alone on a line. */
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
