import { HiddenTitle, CountInBeat, type TransportPlayback } from '@piano/ui/music'
import {
  closestCenter,
  DndContext,
  DragOverlay,
  pointerWithin,
  type CollisionDetection,
  type DragEndEvent,
} from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { Drum, FileText, KeyboardMusic, Music, Plus, ChevronDown } from 'lucide-react'
import { useMemo, useRef, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import {
  defaultPattern,
  styleBook,
  styleVariations,
  catalogPatterns,
  requirePattern,
  usePatterns,
  type Style,
} from '@/entities/pattern'
import { progressionMode, progressionParam } from '@/entities/progression-library'
import { selectChordPlayer, useSettings } from '@/entities/settings'
import { Piano } from '@/features/playback'
import { useOpenShortcuts } from '@/features/shortcuts-help'
import { localText } from '@/shared/i18n'
import { DROP_ANIMATION, useSearchPalette } from '@/shared/lib'
import {
  cn,
  elementIn,
  LANDSCAPE_PHONE,
  LAPTOP,
  REDUCED_MOTION,
  useDragSensors,
  useMediaQuery,
  useRootSize,
  useElementSize,
  useLatestCallback,
  useKeyName,
  useLocale,
  useListFormat,
  modifierCaps,
  useShortcuts,
  useShortcutsPlatform,
} from '@piano/ui/lib'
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
  relayMeter,
  removeChord,
  removeSection,
  resizeChord,
  sectionBars,
  sectionChords,
  setChord,
  sheetToChart,
  withSection,
  writtenOrder,
  type SheetSection as Section,
  type PerformedChord,
  type Performance,
} from '@piano/music/arrangement'
import {
  beatsPerBar,
  parseNumerals,
  printedChord,
  NO_CHORD_ENTRY,
  readChordEntry,
  rootsInCapitals,
  type Chord,
} from '@piano/music'
import { ActionMenu, Group, Rail, RailPanel, Row, say, sayUndo, useDragWords } from '@piano/ui'
import { PLAYER_KEYS } from '../model/player-keys'
import { boxName } from '../model/box-name'
import type { BoxPlace } from '../model/engine'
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
import { watchChordTracks, type ChordTrackInHand } from '../model/use-chord-track'
import { useHeardChord } from '../model/use-heard-chord'
import { useOnlineSheet } from '../model/use-online-sheet'
import type { ChordPanel, ChordShow } from '../model/view'
import { ArrangerSheet } from './ArrangerSheet'
import { ArrangerStrip, type ArrangerSize } from './ArrangerStrip'
import { ChordDialog } from './ChordDialog'
import { ChartBody, FollowRow, StyleRows } from './ChordPlayerPanels'
import { ChordFace, type TileActs } from './ChordTile'
import { KeyChords } from './KeyChords'
import { LibrarySheet } from './LibrarySheet'
import { marksLine } from './marks-line'
import { ChordSheetScore, type ChordSheetMusic } from './ChordSheetScore'
import { SheetSection } from './SheetSection'
import { CHART_HOOK, tileAt } from './dom-hooks'
import { useChordSheetMenu } from './use-chord-sheet-menu'
import { ChordPlayerBar } from './ChordPlayerBar'
import type { ChordPlayerRoutes } from '../model/chord-player-routes'

const SHEET_KEYS = { start: ['Space'], cancel: ['Escape'], end: ['Space', 'Enter'] }

const lands = (active: unknown, over: unknown): boolean => {
  const from = readDragId(active)
  const to = readDragId(over)
  return from !== null && to !== null && landsOn(from, to)
}

const scopedCollision: CollisionDetection = (args) => {
  const scoped = {
    ...args,
    droppableContainers: args.droppableContainers.filter((container) =>
      lands(args.active.id, container.id),
    ),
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

function typedChord(typed: string, previous: Chord | undefined): Chord | null {
  const entry = readChordEntry(rootsInCapitals(typed), previous)
  return entry === NO_CHORD_ENTRY ? null : entry
}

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
const FOOT = { block: '--screen-footer' }
const OVER = { block: '--over-screen-footer' }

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
  const palette = useSearchPalette()
  const openShortcuts = useOpenShortcuts()
  const { t } = useTranslation(['practice', 'common', 'player', 'piece', 'songs'])
  const list = useListFormat()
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
  const sound = useHeardChord()
  const hear = (chord: Chord) => {
    if (!playing) sound(litKeys(chord).keys)
  }
  const undoable = (message: string) => sayUndo(message, hand.undo, watchChordTracks)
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
    (index: number, change: Partial<Pick<Section, 'kind' | 'repeats' | 'variation'>>) =>
      inSection(index, (each) => ({ ...each, ...change })),
  )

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

  const sensors = useDragSensors({ keys: SHEET_KEYS, lands })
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
  const duplicateAt = useLatestCallback((index: number) => {
    hand.edit((sheet) => duplicateSection(sheet, index))
    say(t('chordPlayer.sectionDuplicated'))
  })
  const deleteSection = useLatestCallback((index: number) => {
    const section = shown.sections[index]
    if (!section) return
    hand.edit((sheet) => removeSection(sheet, index))
    undoable(t('chordPlayer.sectionDeleted', { name: sectionKindName(section.kind, locale) }))
  })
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

  const styleName = localText(style.name, locale)
  const playLabel = playing ? t('chordPlayer.stop') : t('chordPlayer.play')
  const transport: TransportPlayback = {
    playing,
    canPlay: hasChords,
    playLabel,
    loop: band.looped !== null,
    loopLabel,
    onStart: toStart,
    onPlay: toggle,
    onLoop: toggleLoop,
  }
  const keyHead = t('chordPlayer.keyChords', { key: keyName(shown.key) })
  const state = hand.draft
    ? t('chordPlayer.draft.label')
    : online.live
      ? t('chordPlayer.live')
      : sheetId === undefined
        ? t('chordPlayer.unsaved')
        : t('chordPlayer.saved')

  const [printing, setPrinting] = useState(false)
  const menu = useChordSheetMenu({
    hand,
    sheetId,
    name,
    style,
    routes,
    onNew,
    onSaveAs,
    onShare,
    onLibrary: () => setLibrary(true),
    onPrint: () => setPrinting(true),
  })
  const sectionHeadings = useMemo(
    () =>
      shown.sections.map(
        (section) =>
          sectionKindName(section.kind, locale) +
          (section.repeats === 1 ? '' : ` ×${section.repeats}`),
      ),
    [shown.sections, locale],
  )
  useShortcuts(
    t('chordPlayer.shortcuts.group'),
    [{ label: t('player:print'), combo: PLAYER_KEYS.print, run: () => setPrinting(true) }],
    { enabled: hasChords },
  )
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
      place={where}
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
        <HiddenTitle title={name} />
        {laptop ? (
          <Rail
            id="chord-player-panels"
            label={t('common:panels')}
            places={RAIL.map((each) => ({
              value: each.panel,
              label: t(`chordPlayer.rail.${each.panel}`),
              icon: each.icon,
            }))}
            value={panel === 'none' ? null : panel}
            onValue={(next) => onPanel(next ?? 'none')}
            panel={
              panel === 'none' ? null : (
                <RailPanel title={panel === 'chords' ? keyHead : t(`chordPlayer.rail.${panel}`)}>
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
            search={{ onSearch: () => palette.open(), onShortcuts: openShortcuts }}
          />
        ) : null}
        <div className="flex min-h-0 min-w-0 flex-1 flex-col">
          <div
            {...CHART_HOOK.on()}
            ref={chartBox}
            className={cn(
              'flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto *:shrink-0',
              laptop ? 'px-10 pt-2.5 pb-6' : 'px-4 pt-4 pb-6',
              arrangerFloats && 'pb-[calc(var(--over-screen-footer)+32px)]',
            )}
          >
            {laptop ? null : (
              <div className="flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-2">
                <ActionMenu
                  label={t('chordPlayer.sheets.menu')}
                  button={
                    <button
                      type="button"
                      aria-label={t('chordPlayer.sheets.open', { name, state })}
                      className="-my-2 min-h-11 min-w-0 rounded-control py-2 text-left text-foreground"
                    >
                      <span className="line-clamp-2 large-text:line-clamp-3 text-2xl/7 font-semibold text-balance large-text:text-[7vw]/tight">
                        <NameRun name={name} />
                      </span>
                    </button>
                  }
                  actions={[...menu.sheets, ...menu.draft]}
                />
                <span
                  className={cn(
                    'flex shrink-0 items-center gap-2 text-sm font-semibold',
                    hand.draft ? 'text-link' : 'text-muted-foreground',
                  )}
                >
                  {!hand.draft && online.live ? (
                    <span aria-hidden className="size-2 shrink-0 rounded-full bg-success" />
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
                    onDuplicate={shown.sections.length < MOST_SECTIONS ? duplicateAt : null}
                    onChange={changeSection}
                    onDelete={deleteSection}
                  />
                ))}
              </SortableContext>
            )}
            {show === 'chords' && shown.sections.length < MOST_SECTIONS ? (
              <Group>
                <Row
                  icon={Plus}
                  tone="link"
                  title={t('chordPlayer.addSection')}
                  onClick={() => hand.edit((sheet) => addSection(sheet))}
                />
              </Group>
            ) : null}
            {dialog !== null && !laptop ? <div aria-hidden className="h-[70dvh]" /> : null}
          </div>
          <div ref={setFoot} className="shrink-0">
            {arrangerOn && laptop && panel !== 'arranger' ? (
              <div className="flex shrink-0 justify-center px-4 pb-3">
                <div className="w-full max-w-140">{arrangerStrip('compact', 'dock')}</div>
              </div>
            ) : null}
            {arrangerFloats && dialog === null && tagged === null ? (
              <div className="relative z-bar h-0 shrink-0">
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
                  'shrink-0 overflow-hidden line-t',
                  standsOnKeys && 'relative z-over-layer',
                )}
              >
                <Piano
                  place="panel"
                  range={widerThanPhone ? CHORD_PLAYER_LAPTOP_KEYS : CHORD_PLAYER_KEYS}
                  marks={shownKeys.marks}
                  keys={shownKeys.keys}
                  sounding={shownSounding}
                  height={KEYS_PX[laptop ? 'laptop' : side ? 'side' : 'phone']}
                  typing="keys"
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
          <div className="flex min-h-14 items-center gap-3 layer px-4">
            <span className="font-semibold">{sectionKindName(heldSection.kind, locale)}</span>
            <span className="text-sm text-muted-foreground tabular-nums">
              {t('chordPlayer.bars', { count: sectionBars(heldSection, meter).length })}
            </span>
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  )

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {menu.picker}
      <ChordPlayerBar
        hand={hand}
        name={name}
        state={state}
        menu={menu}
        transport={transport}
        style={{ book, value: style, onChoose: chooseStyle }}
        keys={{ shown: keysShown, onShown: onKeys }}
        chart={{ show, onShow }}
      >
        {arrangerInHeader ? arrangerStrip(phoneArranger, 'header') : null}
      </ChordPlayerBar>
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

function NameRun({ name }: { name: string }) {
  const cut = name.lastIndexOf(' ') + 1
  return (
    <>
      {name.slice(0, cut)}
      <span className="whitespace-nowrap">
        {name.slice(cut)}
        <ChevronDown
          aria-hidden
          className="ml-1 inline-block size-4 align-[1px] text-muted-foreground"
        />
      </span>
    </>
  )
}
