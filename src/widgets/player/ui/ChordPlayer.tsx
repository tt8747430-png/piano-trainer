import { useMemo, useRef, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { useMidiCommands } from '@/features/playback'
import { usePlayingAlong } from '@/features/progress'
import { styleBook, styleVariations, usePatterns, type Style } from '@/entities/pattern'
import { progressionMode, progressionParam } from '@/entities/progression-library'
import { selectChordPlayer, useSettings } from '@/entities/settings'
import { localText } from '@/shared/i18n'
import {
  cn,
  LANDSCAPE_PHONE,
  LAPTOP,
  modifierCaps,
  useElementSize,
  useLocale,
  useMediaQuery,
  useShortcuts,
  useShortcutsPlatform,
} from '@piano/ui/lib'
import { CountInBeat, HiddenTitle, type TransportPlayback } from '@piano/ui/music'
import { duplicateChord, sectionBars, sectionKindName, setChord } from '@piano/music/arrangement'
import { beatsPerBar, parseNumerals } from '@piano/music'
import { PLAYER_KEYS } from '../model/player-keys'
import { useRelayMeter } from '../model/use-relay-meter'
import { arrangerAt } from '../model/arranger-at'
import { heardIn } from '../model/band-parts'
import { chordAt, chordBefore } from '../model/chart-places'
import type { ChordPlayerRoutes } from '../model/chord-player-routes'
import type { BoxPlace } from '../model/engine'
import { borrowedTriads, chordsAfter, keyChords } from '../model/key-chords'
import { KEYS_PX } from '../model/keys-px'
import { useArrangerPlay } from '../model/use-arranger-play'
import type { ChordTrackInHand } from '../model/use-chord-track'
import { useOnlineSheet } from '../model/use-online-sheet'
import type { ChordPanel, ChordShow } from '../model/view'
import { ArrangerSheet } from './ArrangerSheet'
import { ArrangerStrip, type ArrangerSize } from './ArrangerStrip'
import { ChartDrag } from './ChartDrag'
import { ChordSheetEditor } from './ChordSheetEditor'
import { ChordDialog } from './ChordDialog'
import { ChordPlayerBar } from './ChordPlayerBar'
import { ChordKeys, ChordPlayerFoot } from './ChordPlayerFoot'
import { ChordPlayerRail } from './ChordPlayerRail'
import { ChordSheetScore, type ChordSheetMusic } from './ChordSheetScore'
import { ChordSheetTitle } from './ChordSheetTitle'
import { CHART_HOOK } from './dom-hooks'
import { LibrarySheet } from './LibrarySheet'
import { ChordSheetPrint, type ChordSheetToPrint } from './ChordSheetPrint'
import { useWritePlayed } from './use-write-played'
import { NextPlayedChord } from './WritePlayed'
import { useChartEdits } from './use-chart-edits'
import { useChordSheetMenu } from './use-chord-sheet-menu'

const FIRST_CHORD: BoxPlace = { section: 0, index: 0 }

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
  songPrint: (printed: ChordSheetToPrint) => ReactNode
}) {
  const { t } = useTranslation(['practice', 'player'])
  const locale = useLocale()
  const patterns = usePatterns()
  const book = useMemo(() => styleBook(patterns), [patterns])
  const prefs = useSettings(selectChordPlayer)
  const laptop = useMediaQuery(LAPTOP)
  const sideways = useMediaQuery(LANDSCAPE_PHONE)
  const { shown, band: setup, tempo } = hand
  const { meter } = shown
  const style = book.get(setup.style)
  const styleName = localText(style.name, locale)
  const band = useArrangerPlay({
    hand,
    style,
    settings: setup,
    block: prefs.voicing === 'block',
    follow: prefs.follow,
    styleName,
  })
  const { playing, lit: ownLit, beat: ownBeat } = band
  const online = useOnlineSheet(sheetId, playing ? ownLit : null, playing ? ownBeat : null)
  const theirs = playing ? null : online.remote
  const lit = theirs ? { section: theirs.section, index: theirs.index } : ownLit
  const beat = theirs ? theirs.beat : ownBeat
  const edits = useChartEdits(hand, band)
  const { picked, opened } = edits
  const [tagged, setTagged] = useState<number | null>(null)
  const [library, setLibrary] = useState(false)
  const [printing, setPrinting] = useState(false)
  const [phoneArranger, setPhoneArranger] = useState<ArrangerSize>('compact')
  const chartBox = useRef<HTMLDivElement>(null)
  const { width: chartWidth } = useElementSize(chartBox)
  const standsOnKeys = keysShown && !laptop && opened !== null
  const shownChord =
    chordAt(shown, lit ?? picked ?? edits.added ?? FIRST_CHORD) ?? chordAt(shown, FIRST_CHORD)

  const hasChords = shown.sections.some((section) => section.bars.length > 0)
  const toggle = () => band.toggle(picked && chordAt(shown, picked) ? picked : undefined)
  useMidiCommands({ play: toggle })
  const writing = useWritePlayed({ hand, edits, rests: playing || opened !== null })
  usePlayingAlong(playing)
  const toStart = () => {
    edits.pick(FIRST_CHORD)
    if (playing) band.playFrom(FIRST_CHORD)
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

  const before = chordBefore(shown, picked)
  const offered = {
    inKey: keyChords(shown.key),
    borrowed: borrowedTriads(shown.key),
    next: chordsAfter(shown.key, before),
    before,
  }
  const relay = useRelayMeter(hand)
  const chooseStyle = (chosen: Style) => {
    const heard = heardIn(chosen, setup)
    if (chosen.meter === hand.sheet.meter) hand.setBand({ style: chosen.id, ...heard })
    else {
      relay(chosen.meter, chosen.id)
      hand.setBand(heard)
    }
  }
  const openedChord = opened ? chordAt(shown, opened.place) : undefined
  const wrongBar = useMemo(() => {
    const section = opened ? shown.sections[opened.place.section] : undefined
    if (!opened || !section) return null
    const bars = sectionBars(section, meter)
    const at = bars.findIndex((bar) =>
      bar.pieces.some((piece) => piece.chord === opened.place.index),
    )
    const bar = bars[at]
    return bar?.wrong
      ? t('chordPlayer.wrongBarSheet', { bar: at + 1, count: bar.beats, beats: beatsPerBar(meter) })
      : null
  }, [opened, shown.sections, meter, t])

  const playLabel = playing ? t('chordPlayer.stop') : t('chordPlayer.play')
  const transport: TransportPlayback = {
    playing,
    reason: hasChords || playing ? undefined : t('chordPlayer.addFirst'),
    playLabel,
    loop: band.looped !== null,
    loopLabel,
    onStart: toStart,
    onPlay: toggle,
    onLoop: toggleLoop,
  }
  const state = hand.draft
    ? t('chordPlayer.draft.label')
    : online.live
      ? t('chordPlayer.live')
      : sheetId === undefined
        ? t('chordPlayer.unsaved')
        : t('chordPlayer.saved')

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
  const headings = useMemo(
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
  const place = prefs.follow
    ? arrangerAt({
        laptop,
        sideways,
        inPanel: panel === 'arranger',
        full: phoneArranger === 'full',
      })
    : null
  const arranger = place && (
    <ArrangerStrip
      panel={{ ...band.panel, toggle }}
      device={band.device}
      size={place === 'panel' ? 'full' : place === 'dock' ? 'compact' : phoneArranger}
      place={place}
      onSize={(next) => {
        if (!laptop) setPhoneArranger(next)
        else if (next === 'full') onPanel('arranger')
      }}
    />
  )
  const leaveLibrary = (go: () => void) => {
    setLibrary(false)
    go()
  }

  return (
    <div
      className={cn(
        'flex min-h-0 flex-1 flex-col',
        keysShown && '-mb-[env(safe-area-inset-bottom)] keys-foot',
      )}
    >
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
        writing={writing}
      >
        {place === 'header' ? arranger : null}
      </ChordPlayerBar>
      <ChartDrag
        hand={hand}
        inSection={edits.inSection}
        tiles={[...offered.inKey, ...offered.borrowed, ...offered.next]}
      >
        <div
          data-toast-over={laptop ? (panel === 'none' ? 'rail' : 'panel') : undefined}
          className="flex min-h-0 flex-1 flex-col lg:flex-row"
        >
          <HiddenTitle title={name} />
          {laptop ? (
            <ChordPlayerRail
              hand={hand}
              panel={panel}
              onPanel={onPanel}
              keyChords={{
                offered,
                onAdd: edits.addKeyChord,
                writing,
              }}
              styles={{ book, value: style.id, onChoose: chooseStyle }}
              arranger={place === 'panel' ? arranger : null}
              chart={{ show, onShow }}
            />
          ) : null}
          <div className="flex min-h-0 min-w-0 flex-1 flex-col">
            <div className="relative flex min-h-0 flex-1 flex-col">
              <div
                {...CHART_HOOK.on()}
                ref={chartBox}
                className={cn(
                  'flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto *:shrink-0',
                  laptop ? 'px-12 pt-3 pb-6' : 'px-4 pt-4 pb-6',
                  place === 'float' && 'pb-[calc(var(--over-screen-footer)+32px)]',
                )}
              >
                {laptop ? null : (
                  <ChordSheetTitle
                    name={name}
                    state={state}
                    draft={hand.draft}
                    live={online.live}
                    menu={menu}
                  />
                )}
                {show === 'sheet' ? (
                  <ChordSheetScore
                    sheet={shown}
                    style={style}
                    styleName={styleName}
                    block={prefs.voicing === 'block'}
                    headings={headings}
                    playing={playing}
                    lit={lit}
                    beat={beat}
                    onPlayFrom={band.playFrom}
                    onChords={() => onShow('chords')}
                    sheetMusic={sheetMusic}
                  />
                ) : (
                  <ChordSheetEditor
                    hand={hand}
                    edits={edits}
                    lit={lit}
                    beat={beat}
                    variations={styleVariations(style).length}
                    width={chartWidth}
                    onTag={setTagged}
                  />
                )}
                {opened !== null && !laptop ? <div aria-hidden className="h-[70dvh]" /> : null}
              </div>
              <CountInBeat count={band.counting} />
            </div>
            <NextPlayedChord writing={writing} musicKey={shown.key} />
            <ChordPlayerFoot
              arrangerAt={place}
              arranger={arranger}
              covered={opened !== null || tagged !== null}
              narrow={phoneArranger === 'minimized'}
              keys={
                keysShown ? (
                  <ChordKeys
                    chord={shownChord?.chord}
                    sounds={lit !== null}
                    lifted={standsOnKeys}
                  />
                ) : null
              }
            />
          </div>
        </div>
      </ChartDrag>
      {printing ? (
        <ChordSheetPrint
          sheet={shown}
          show={show}
          style={style}
          block={prefs.voicing === 'block'}
          title={name}
          tempo={tempo}
          headings={headings}
          songPrint={songPrint}
          onDone={() => setPrinting(false)}
        />
      ) : null}
      {opened && openedChord ? (
        <ChordDialog
          open
          {...(standsOnKeys ? { floor: KEYS_PX[sideways ? 'side' : 'phone'] } : {})}
          onOpenChange={(open) => (open ? null : edits.close())}
          aside={opened.aside}
          chord={openedChord.chord}
          beats={openedChord.beats}
          wrong={wrongBar}
          musicKey={shown.key}
          before={chordBefore(shown, opened.place)}
          typed={opened.typed}
          onChord={(chord, played) => {
            edits.inSection(opened.place.section, (each) =>
              setChord(each, opened.place.index, chord),
            )
            if (!played) edits.hear(chord)
          }}
          onBeats={(beats) => edits.acts.resize(opened.place, beats)}
          onPlayFrom={() => {
            edits.close()
            band.playFrom(opened.place)
          }}
          onDuplicate={() => {
            edits.inSection(opened.place.section, (each) =>
              duplicateChord(each, opened.place.index),
            )
            edits.close()
          }}
          onRemove={() => edits.acts.remove(opened.place)}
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
          onChange={(marks) => edits.inSection(tagged, (each) => ({ ...each, marks }))}
        />
      ) : null}
      <LibrarySheet
        laptop={laptop}
        open={library}
        onOpenChange={setLibrary}
        current={sheetId}
        minor={shown.key.minor}
        onOpenSaved={(sheet) => leaveLibrary(() => routes.openSheet(sheet.id))}
        onSaveAs={() => leaveLibrary(onSaveAs)}
        onOpenSong={(song) => leaveLibrary(() => routes.openSong(song))}
        onOpenProgression={(progression) =>
          leaveLibrary(() => {
            const minor = progressionMode(progression, shown.key.minor)
            routes.openLine(
              parseNumerals(progressionParam(progression, minor)) ?? [],
              minor,
              localText(progression.name, locale),
              progression.size ?? 'triads',
            )
          })
        }
      />
    </div>
  )
}
