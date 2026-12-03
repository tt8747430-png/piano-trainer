import {
  ArrowUpDown,
  Download,
  Eye,
  Hand,
  Hourglass,
  Keyboard,
  Layers,
  LayoutPanelTop,
  Play,
  Printer,
  Repeat,
  Search,
  SlidersHorizontal,
  Volume2,
  type LucideIcon,
} from 'lucide-react'
import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { useStaffNames, type PieceLayout, type ScoreHeader, type StaffName } from '@/entities/piece'
import { selectScoreView, useSettings, useSettingsStoreApi } from '@/entities/settings'
import { setScoreView } from '@/features/set-preference'
import { selectDays, streak, useProgress } from '@/entities/progress'
import { useToday } from '@/widgets/practice-days'
import {
  isMidiConnected,
  MidiButton,
  useHeldKeys,
  useMidiConnection,
} from '@/features/connect-midi'
import { LiveKeyboard } from '@/features/live-keyboard'
import { cn, LANDSCAPE_PHONE, LAPTOP, useMediaQuery } from '@/shared/lib'
import type { Performance } from '@/shared/lib/arrangement'
import { barNumber, opensOnPickup, TICKS_PER_BEAT } from '@/shared/lib/music'
import {
  ActSearch,
  CountInBeat,
  Dropdown,
  GroupRow,
  Rail,
  RailButton,
  RailPanel,
  type MenuAction,
  type MenuItem,
} from '@/shared/ui'
import { useOpenShortcuts } from '@/features/shortcuts-help'
import { ScoreBand, type BandTranspose, type Popped } from '@/widgets/score-band'
import type { Hands } from '@/shared/lib/schedule'
import { useShortcuts } from '@/shared/lib/shortcuts'
import { ChordView, shownView, viewNeeds } from '@/widgets/chord-views'
import {
  HandsButton,
  TransportPiano,
  HandsSheet,
  LoopButton,
  PracticeSheet,
  PlayerArea,
  PlayerScreen,
  PlayerClose,
  PlayerDock,
  ScoreBar,
  usePlayerShortcuts,
  WaitLine,
  PlayedThrough,
  speedTempo,
  type PracticePlayer,
  type PracticeView,
} from '@/widgets/practice-player'
import { SheetMusic } from '@/widgets/sheet-music'
import { ModeSwitch } from '@/widgets/mode-switch'
import { SongPrint } from '@/widgets/song-print'
import { PianoHands } from '@/widgets/piano-hands'
import { PlayerPlayback } from '@/widgets/player-settings'
import { ViewPanel, ViewSection } from '@/widgets/score-view-menu'
import {
  SettingsExtrasContext,
  SettingsPanelContext,
  type SettingsExtras,
  type SettingsPageRow,
} from '@/widgets/player-setup'
import { useChordKeys } from '../model/use-chord-keys'
import { PlayerExport, useExportItems, usePlayerFiles } from './PlayerExport'
import type { MusicXmlFormat } from '@/features/song-files'
import { PickView, ViewMenu } from './PickView'
import type { PlayerPanel } from '../model/player-search'
import { SongHead } from './SongHead'
import type { ScoreAnnotation } from '@/shared/lib/notation'

/** A walk or a progression: one section, named nowhere. */
const NO_HEADINGS: readonly string[] = []
/** A walk or a progression: the piano's staves alone. */
const NO_STAVES: readonly { readonly name?: StaffName }[] = []
/** A walk or a progression: no acts of its own. */
/** A walk or a progression: no tools of its own. */
const NO_ACTS_MORE: readonly MenuAction[] = []
/** A walk or a progression: no pages of its own in the Settings. */
const NO_PAGES: readonly SettingsPageRow[] = []

/** The rail's places on a laptop (R74, PlayerDesk's rail), each opening its panel. */
const RAIL: readonly { readonly panel: Exclude<PlayerPanel, 'none'>; readonly icon: LucideIcon }[] =
  [
    { panel: 'versions', icon: Layers },
    { panel: 'view', icon: LayoutPanelTop },
    { panel: 'audio', icon: Volume2 },
  ]

/**
 * The keys' height docked at the foot (R74, the loop of 2026-11-27): PlayerApp's 198 less the home
 * indicator's 34 under them, PlayerDesk's 217, and a phone on its side the editor's least, 96.
 */
const KEYS_PX: Readonly<Record<'phone' | 'side' | 'laptop', number>> = {
  phone: 164,
  side: 96,
  laptop: 217,
}

/**
 * The Player's screen over any Performance (Flowkey's shape, ADR 0061): its bar (`ScoreBar`, ADR
 * 0115, R29: Close, the title and Edit; Piano keys, MIDI and the one gear, the Player's Settings with the
 * music's acts, Flat's one menu; its tools, ADR 0108: the View,
 * named by the view shown, then the music's own tools, a piece's Transpose and Simplify, ADR 0105);
 * the music under its title (ADR 0114) as the View
 * shows it (ADR 0108: the sheet music, Chords over lyrics, Diagrams or the Grid), Wait mode's line,
 * the transport under it (the loop, Restart, ‹ ▶ ›, Pace and the metronome, R36), the
 * count-in's beat large over it all while Listen counts in (ADR 0105), and the keys a window over the
 * music's foot, moved and sized by the learner (loop round 24); the computer's keys
 * drive it (`usePlayerShortcuts`). Settings' Print puts the music as the View shows it in print
 * (`SongPrint`, ADR 0107).
 */
export function PlayerLayout({
  title,
  about,
  credits,
  layout,
  onClose,
  view,
  player,
  performance,
  headings = NO_HEADINGS,
  setup,
  versions,
  pages: musicPages = NO_PAGES,
  onEdit,
  piano = true,
  staves = NO_STAVES,
  recordings,
  musicXml,
  share,
  status,
  display,
  playback,
  audio,
  moreActs = NO_ACTS_MORE,
  annotations,
  annotating,
  bestBefore = null,
  version,
  transpose,
  bandEnd,
  panel,
  onPanel,
}: {
  /** The rail's panel open on a laptop (R74): Versions at first, View, Audio, or none. */
  panel: PlayerPanel
  onPanel(panel: PlayerPanel): void
  /** The version open, under the band's name ("Simplified"): a piece's. */
  version?: string | undefined
  /** The band's Transpose: a piece's semitones and the key they land in. */
  transpose?: BandTranspose | undefined
  /** What stands at the band's end, before Piano keys: the song's Version history. */
  bandEnd?: ReactNode
  /** A song's best Wait pass before the one just finished, said beside its score; none elsewhere. */
  bestBefore?: number | null
  /** The learner's typed marks, written on the score (R29 B8); none for a walk. */
  annotations?: readonly ScoreAnnotation[] | undefined
  /** The Annotate bar over the score while it is on (R29 B8). */
  annotating?: ReactNode
  /** The music's own acts in the foot's More (R31-P): a piece's Annotate. */
  moreActs?: readonly MenuAction[]
  /** The music's own on the Settings' Playback page (R31-P): a score's Swing. */
  playback?: ReactNode
  /** The laptop's Audio panel (the board's AUDPANEL): the room and each part's level; a run has none. */
  audio?: ReactNode
  /**
   * Whether the sheet writes the piano's staves: not for a song that hides them, a lead sheet (ADR
   * 0114). The keys and what plays are the same.
   */
  piano?: boolean
  /** The piece's single staves, top down, each printed and switched in the View by its name (ADR 0097). */
  staves?: readonly { readonly name?: StaffName }[]
  /** The song's recordings in the name's menu (SONGMENU): how many, and the way to them; a piece's. */
  recordings?: { readonly count: number; readonly onSelect: () => void } | undefined
  title: string
  /** What the Settings' head says of the music before its tempo: its key and its time ("G major", "3/4"). */
  about?: readonly string[] | undefined
  /** Printed under the title on the sheet (ADR 0114): a piece's subtitle, composer, lyricist, arranger. */
  credits?: ScoreHeader | undefined
  /** The score's staff size and the most bars a line holds (ADR 0114): a piece's. */
  layout?: PieceLayout | undefined
  onClose: () => void
  view: PracticeView
  player: PracticePlayer
  performance: Performance
  /** Each section's name, by section: shown at its first bar; none for music with one section. */
  headings?: readonly string[]
  /** The Settings: its gear, in the bar, and the sheet it opens (`SettingsSheet`). */
  setup: ReactNode
  /** The laptop's Versions panel, where the song's versions are listed (R74, VERPANEL); else the Setup. */
  versions?: ReactNode
  /** The music's own pages of the Settings: a piece's Transpose and Version; none for a walk. */
  pages?: readonly SettingsPageRow[]
  /** The bar's Play · Edit (loop round 61): a piece's own, none for a walk. */
  onEdit?: (() => void) | undefined
  /** Export…'s MusicXML: a piece's music as written (ADR 0107). */
  musicXml?: ((format?: MusicXmlFormat) => void) | undefined
  /** Share link: a piece's, as its page shares it; its own act, never Export's row (R31-S). */
  share?: { readonly onSelect: () => void } | undefined
  /** What the screen says beside Wait mode's line, only while it says something: what a piece's Share said. */
  status?: ReactNode
  /** Display's own choices after the View's: a single-staff song's Clef (R29 B7). */
  display?: ReactNode
}) {
  const { t } = useTranslation(['player', 'songs', 'settings', 'music', 'common'])
  const { practice } = player
  const scoreView = useSettings(selectScoreView)
  const held = useHeldKeys()
  const { hidden } = player
  const sheetView = useMemo(() => ({ ...scoreView, hidden }), [scoreView, hidden])
  const names = useStaffNames(staves)
  // The view saved, where the music can show it, else the one it falls back to (ADR 0108).
  const needs = useMemo(() => viewNeeds(performance), [performance])
  const pickup = opensOnPickup(performance.bars, performance.meter)
  const shown = shownView(scoreView.music, needs)
  // The hands button where the music has both hands: none for a one-hand line (R29).
  const twoHands = useMemo(() => {
    const hands = new Set(performance.notes.map((note) => note.hand))
    return hands.has('rh') && hands.has('lh')
  }, [performance])
  // With no hands button, a hand chosen before (a song edited down to one) is forgotten: both play.
  const { hands: chosenHands } = view
  const { setHands } = player
  useEffect(() => {
    if (!twoHands && chosenHands !== 'both') setHands('both')
  }, [twoHands, chosenHands, setHands])
  usePlayerShortcuts(player, view, onClose)
  // The Hands sheet (R36), from the foot bar's Hands.
  const [handsOpen, setHandsOpen] = useState(false)
  // Played through (the board's PlayerDone): opened as a Wait pass reaches the song's end.
  const finished = player.feedback?.kind === 'finished' ? player.feedback : null
  const isFinished = finished !== null
  const [doneOpen, setDoneOpen] = useState(false)
  const [wasFinished, setWasFinished] = useState(isFinished)
  if (wasFinished !== isFinished) {
    setWasFinished(isFinished)
    if (isFinished) setDoneOpen(true)
  }
  const days = useProgress(selectDays)
  const today = useToday()
  const daysInARow = useMemo(() => streak(days, today), [days, today])
  const { connection } = useMidiConnection()
  // The keys play at a tap; the hands at the keys are watched (R36).
  const playable = isMidiConnected(connection) || (player.keys && !scoreView.hands)
  // Print (ADR 0107): the music printed as the View shows it, while its render stands.
  const [printing, setPrinting] = useState(false)
  const [exporting, setExporting] = useState(false)
  const settingsStore = useSettingsStoreApi()
  const playing = practice.state.playing
  const laptop = useMediaQuery(LAPTOP)
  const side = useMediaQuery(LANDSCAPE_PHONE)
  const keysPx = KEYS_PX[laptop ? 'laptop' : side ? 'side' : 'phone']
  // The Settings' head's ··· (its canvas): the music's acts only, in parts: the song's, practice's,
  // the tools, sharing. Every setting is the gear's; Share link is the head's own button.
  const moreMenu: MenuAction[] = (
    [
      ...moreActs.map((act) => ({ ...act, group: 'practice' })),
      {
        key: 'print',
        group: 'tools',
        label: t('print'),
        icon: Printer,
        onSelect: () => setPrinting(true),
      },
      {
        key: 'export',
        group: 'share',
        label: t('songs:export.action'),
        icon: Download,
        onSelect: () => setExporting(true),
      },
    ] satisfies MenuAction[]
  ).map((act): MenuAction => ({ ...act, unnamed: true }))
  const files = usePlayerFiles({
    music: { performance, title, tempo: player.tempo },
    staves: names,
    musicXml,
  })
  const exportItems = useExportItems(files)
  // The name's menu on a laptop, as the board's SONGMENU: Recordings with their count, then the file's
  // acts after a hairline (Share link, Export › its files, Print), then the music's own (Annotate).
  const bandActs: MenuItem[] = (
    [
      ...(recordings
        ? [
            {
              key: 'recordings',
              group: 'song',
              label: t('band.recordings'),
              value: String(recordings.count),
              onSelect: recordings.onSelect,
            },
          ]
        : []),
      ...(share
        ? [
            {
              key: 'share',
              group: 'file',
              label: t('songs:library.shareLink'),
              onSelect: share.onSelect,
            },
          ]
        : []),
      {
        key: 'export',
        group: 'file',
        label: t('songs:export.title'),
        items: exportItems,
      },
      { key: 'print', group: 'file', label: t('print'), onSelect: () => setPrinting(true) },
      ...moreActs.map(({ key, label, onSelect }) => ({ key, label, onSelect, group: 'practice' })),
    ] satisfies MenuItem[]
  ).map((act): MenuItem => ({ ...act, unnamed: true }))
  // The Player's one Settings (R29, Flat's one menu): how the Player works, then the acts on this
  // music: its own (a piece's Sections and Song information), Export… and Print.
  const extras: SettingsExtras = {
    head: (
      <SongHead
        title={title}
        detail={[...(about ?? []), t('music:bpm', { tempo: player.tempo })].join(' · ')}
        share={share?.onSelect}
        acts={moreMenu}
      />
    ),
    pages: [
      ...musicPages,
      {
        id: 'playback',
        label: t('settingsPage.playback'),
        icon: SlidersHorizontal,
        content: <PlayerPlayback>{playback}</PlayerPlayback>,
      },
      {
        id: 'display',
        label: t('settingsPage.display'),
        icon: Eye,
        value: shown === 'sheet' ? t(`music:sheet.layout.${scoreView.layout}`) : undefined,
        content: (
          <>
            <ViewSection view={shown} words={needs.lyrics !== 'words'} />
            {display}
          </>
        ),
      },
    ],
    // Its acts are More's (R31-P): the sheet holds how the Player works, never what it does.
    acts: [],
  }
  // A chord view's keys in Listen: the chord sounding as its diagram draws it (ADR 0108); a pattern
  // lesson's, each note as it sounds, whatever the view (ADR 0111).
  const chordKeys = useChordKeys(
    performance,
    practice.state,
    shown !== 'sheet' && view.keys !== true,
  )
  // Where the music stands: the notes awaited, or where Listen stopped.
  const cursorTick = performance.beatGroups[practice.state.beatGroup]?.tick ?? 0
  // Docked at the foot on both sizes (R74, PlayerDesk's and PlayerApp's): the whole width beside the
  // panel, a hairline above, the music ending over them; hidden, nothing stands in their place.
  const keys = !player.keys ? null : (
    <PlayerArea area="keys" className="-mx-gutter shadow-[0_-1px_0_var(--color-border)] lg:-mx-6">
      {scoreView.hands ? (
        // The hands at the keys in the keys' place (R36, flowkey's): watched, never tapped.
        <PianoHands
          height={keysPx}
          notes={performance.notes}
          perSecond={(player.shownTempo * TICKS_PER_BEAT) / 60}
          now={() => practice.clock?.() ?? cursorTick}
          playing={practice.clock !== null}
          held={held}
          marks={player.marks}
          wrong={player.wrong}
          faded={player.practised === 'both' ? null : player.practised === 'rh' ? 'lh' : 'rh'}
          range={{ low: player.range.from, high: player.range.to }}
          angle={scoreView.angle}
          handsShown={scoreView.handsOnKeys}
          onShowKeys={() => setScoreView(settingsStore, { hands: false })}
        />
      ) : (
        <LiveKeyboard
          height={keysPx}
          range={player.range}
          inView={chordKeys ? chordKeys.inView : player.inView}
          // Wait mode's chord across both hands is all in sight, the keys narrowing to hold it.
          fitInView
          marks={chordKeys?.marks ?? player.marks}
          wrong={player.wrong}
          // Keys the pedal alone holds, ringed apart from a hand's (A27): the score's pedal and the keys
          // it holds while the music sounds; stopped, nothing hangs (R31-P).
          outlined={chordKeys || !playing ? undefined : player.pedalKeys}
          onKeyPress={player.tapKey}
          // Space is Play here: the pedal is the bar's Sustain, or a MIDI keyboard's.
          spacePedal={false}
        />
      )}
    </PlayerArea>
  )
  const openShortcuts = useOpenShortcuts()
  const [searching, setSearching] = useState(false)
  const [popped, setPopped] = useState<Popped | null>(null)
  // The rail's foot from the keys (PlayerDesk's Shortcuts, Panels): Search ⌘K; Shortcuts' ? is the app's.
  useShortcuts(t('shortcuts.panels'), [
    { label: t('rail.search'), combo: { code: 'KeyK', mod: true }, run: () => setSearching(true) },
  ])
  // Search for an act's Suggested, PlayerDesk's: Play, Loop, Transpose, Mode, Hands (the last two in Playback options).
  const acts = [
    {
      id: 'play',
      label: t('shortcuts.playStop'),
      icon: Play,
      keys: 'Space',
      run: playing ? practice.stop : practice.play,
    },
    { id: 'loop', label: t('shortcuts.loop'), icon: Repeat, keys: 'R', run: player.toggleLoop },
    ...(transpose
      ? [
          {
            id: 'transpose',
            label: t('band.transpose'),
            icon: ArrowUpDown,
            run: () => setPopped('transpose'),
          },
        ]
      : []),
    { id: 'mode', label: t('band.mode'), icon: Hourglass, run: () => setPopped('options') },
    ...(twoHands
      ? [{ id: 'hands', label: t('hands'), icon: Hand, run: () => setPopped('options') }]
      : []),
  ]
  // The rail's places (R74, PlayerDesk): Versions, View, Audio; the place open again folds its panel.
  const rail = (
    <Rail
      label={t('common:panels')}
      foot={
        <>
          <RailButton
            label={t('rail.search')}
            icon={Search}
            tab={false}
            tip={`${t('rail.search')} · ⌘K`}
            onClick={() => setSearching(true)}
          />
          <RailButton
            label={t('rail.shortcuts')}
            icon={Keyboard}
            tab={false}
            tip={`${t('rail.shortcuts')} · ?`}
            onClick={openShortcuts}
          />
        </>
      }
    >
      {RAIL.map((each) => (
        <RailButton
          key={each.panel}
          label={t(`rail.${each.panel}`)}
          icon={each.icon}
          selected={panel === each.panel}
          onClick={() => onPanel(panel === each.panel ? 'none' : each.panel)}
        />
      ))}
    </Rail>
  )
  const fold = () => onPanel('none')
  const panelBody =
    panel === 'versions' && versions ? (
      <RailPanel title={t('rail.versions')} onFold={fold}>
        {versions}
      </RailPanel>
    ) : panel === 'versions' ? (
      // The music's own choices: its versions, its staves, a chart's accompaniment (the gear's first page).
      <SettingsPanelContext value={{ title: t('rail.versions'), onFold: fold }}>
        <SettingsExtrasContext value={extras}>{setup}</SettingsExtrasContext>
      </SettingsPanelContext>
    ) : panel === 'view' ? (
      <RailPanel title={t('rail.view')} onFold={fold}>
        <ViewPanel
          view={shown}
          words={needs.lyrics !== 'words'}
          reasons={Object.fromEntries(
            Object.entries(needs).map(([view, need]) => [view, t(`needs.${need}`)]),
          )}
          onPick={(music) => setScoreView(settingsStore, { music })}
        />
        {display}
      </RailPanel>
    ) : panel === 'audio' ? (
      <RailPanel title={t('rail.audio')} onFold={fold}>
        {audio ?? <PlayerPlayback>{playback}</PlayerPlayback>}
      </RailPanel>
    ) : null
  return (
    <div data-player-screen="" className="flex min-h-0 flex-1 flex-col">
      {laptop ? (
        <div className="z-20">
          <ScoreBand
            title={title}
            version={version}
            acts={bandActs}
            playback={{
              playing,
              onStart: () => practice.jumpToBeatGroup(0),
              onPlay: playing ? practice.stop : practice.play,
              speed: player.tempo / player.ownTempo,
              onSpeed: (speed) => player.setTempo(speedTempo(player.ownTempo, speed)),
              click: player.click,
              onClick: player.setClick,
              loop: player.loop !== null,
              loopLabel: t(player.loop ? 'band.stopLoop' : 'band.loop'),
              onLoop: player.toggleLoop,
            }}
            practiceRows={
              <>
                <GroupRow label={t('band.mode')}>
                  <Dropdown
                    quiet
                    align="end"
                    label={t('band.mode')}
                    value={view.mode === 'listen' ? 'listen' : 'wait'}
                    options={[
                      { value: 'listen', label: t('band.listen') },
                      { value: 'wait', label: t('band.wait') },
                    ]}
                    onChange={(next) =>
                      next === 'wait' ? player.setMode('wait') : player.listenAt(player.tempo)
                    }
                  />
                </GroupRow>
                {twoHands ? (
                  <GroupRow label={t('hands')}>
                    <Dropdown<Hands>
                      quiet
                      align="end"
                      label={t('hands')}
                      value={view.hands}
                      options={(['both', 'rh', 'lh'] as const).map((hands) => ({
                        value: hands,
                        label: t(`common:hands.${hands}`),
                      }))}
                      onChange={player.setHands}
                    />
                  </GroupRow>
                ) : null}
              </>
            }
            transpose={transpose}
            mode="practice"
            onPractice={() => undefined}
            onEdit={onEdit}
            keysShown={player.keys ? (scoreView.hands ? 'hands' : 'keys') : 'off'}
            onKeysShown={(next) => {
              player.setKeys(next !== 'off')
              if (next !== 'off') setScoreView(settingsStore, { hands: next === 'hands' })
            }}
            end={bandEnd}
            popped={popped}
            onPopped={setPopped}
          />
        </div>
      ) : null}
      <div className="flex min-h-0 flex-1">
        {laptop ? (
          <>
            {rail}
            {panelBody}
            <ActSearch open={searching} onOpenChange={setSearching} acts={acts} />
          </>
        ) : null}
        <div className="flex min-h-0 min-w-0 flex-1 flex-col lg:px-6">
          {/* While Diagrams plays, the bar and the tools row step aside (ADR 0108). */}
          <PlayerScreen aside={shown === 'diagrams' && practice.state.playing} docked>
            {/* The score's bar, the editor's (ADR 0115, loop round 61): Close; Play · Edit where the
          editor's stands; the views and Settings at the end, one glass group on a phone, the views'
          pill beside Settings on a laptop. The title is the score's. The loop is the transport's (ADR
          0108). */}
            {laptop ? null : (
              <ScoreBar
                lead={<PlayerClose onClose={onClose} />}
                middle={onEdit ? <ModeSwitch mode="play" onSwitch={onEdit} /> : undefined}
                actions={
                  <>
                    <div className="max-sm:hidden">
                      <PickView shown={shown} needs={needs} />
                    </div>
                    <div className="flex items-center rounded-pill glass">
                      <div className="sm:hidden">
                        <ViewMenu shown={shown} needs={needs} />
                      </div>
                      {/* MIDI only while a keyboard is connected or connecting (R31-P, R32); it is
                  connected from Settings › Connect a piano. */}
                      {isMidiConnected(connection) || connection.kind === 'connecting' ? (
                        <MidiButton variant="tool" />
                      ) : null}
                      <SettingsExtrasContext value={extras}>{setup}</SettingsExtrasContext>
                    </div>
                  </>
                }
              />
            )}
            <PlayerArea area="sheet" className={cn('relative', laptop && '[--float-room:1rem]')}>
              {annotating}
              {shown === 'sheet' ? (
                <SheetMusic
                  view={sheetView}
                  piano={piano}
                  staffNames={names}
                  title={title}
                  credits={credits}
                  layout={layout}
                  // The pedal as it plays (A27): its Ped. marks the ones heard, lit as they pass.
                  performance={player.performance}
                  headings={headings}
                  current={practice.state.beatGroup}
                  loop={player.loop}
                  fingers={player.fingers}
                  names={player.names}
                  positions={player.positions}
                  muted={player.muted}
                  onJump={practice.jumpToBeatGroup}
                  playing={practice.state.playing}
                  onLoopChange={player.setLoop}
                  annotations={scoreView.annotations ? annotations : undefined}
                />
              ) : (
                <ChordView
                  view={shown}
                  title={title}
                  credits={credits}
                  performance={performance}
                  headings={headings}
                  practice={practice}
                  loop={player.loop}
                  onLoopChange={player.setLoop}
                  words={scoreView.lyrics}
                  diagramsStrip={scoreView.diagramsStrip}
                  lyricsStrip={scoreView.lyricsStrip}
                  pinned={scoreView.pinned}
                  textSize={scoreView.textSize}
                />
              )}
            </PlayerArea>
            {/* Wait mode's line and what the screen says: room only while there is something to say,
          so nothing reserves a band between the music and the keys (R32). Before Play, Wait mode's
          line is kept for a screen reader, taking no room until it speaks. */}
            {view.mode !== 'listen' || status ? (
              <PlayerArea
                area="status"
                className={cn(
                  'text-center landscape-phone:max-w-[45vw] landscape-phone:self-center',
                  (player.feedback !== null || Boolean(status)) && 'py-1 landscape-phone:py-0',
                )}
              >
                {view.mode !== 'listen' ? <WaitLine feedback={player.feedback} /> : null}
                {status}
              </PlayerArea>
            ) : null}
            {keys}
            {/* On a phone the transport floats over the music's foot as PlayerApp's (loop 25): three
          glass groups, no band or hairline under them, 10 above the keys or the home indicator. A
          laptop has none (R74): the band holds the transport. */}
            {laptop ? null : (
              <PlayerArea
                area="dock"
                className="mb-[calc(env(safe-area-inset-bottom)+0.25rem)]! w-full narrow-phone:px-1 landscape-phone:mb-1!"
              >
                <div className="mx-auto w-full max-w-xl lg:w-fit">
                  <PlayerDock
                    practice={practice}
                    loop={
                      <LoopButton
                        bars={
                          player.loop
                            ? {
                                first: barNumber(player.loop.first, pickup),
                                last: barNumber(player.loop.last, pickup),
                              }
                            : null
                        }
                        onToggle={player.toggleLoop}
                      />
                    }
                    pace={
                      <PracticeSheet
                        performance={performance}
                        practice={practice}
                        mode={view.mode}
                        tempo={player.tempo}
                        ownTempo={player.ownTempo}
                        piano={playable}
                        handsAtKeys={player.keys && scoreView.hands}
                        click={player.click}
                        onWait={() => player.setMode('wait')}
                        onPlay={player.listenAt}
                        onTempo={player.setTempo}
                        onClick={player.setClick}
                        loop={
                          player.loop
                            ? {
                                bars: {
                                  first: barNumber(player.loop.first, pickup),
                                  last: barNumber(player.loop.last, pickup),
                                },
                                repeats: player.repeats,
                                between: player.between,
                                speedUp: player.speedTraining,
                                onRepeats: player.setRepeats,
                                onBetween: player.setBetween,
                                onSpeedUp: player.setSpeedTraining,
                              }
                            : null
                        }
                      />
                    }
                    hands={
                      twoHands ? (
                        <HandsButton hands={view.hands} onOpen={() => setHandsOpen(true)} />
                      ) : null
                    }
                    keyboard={
                      <TransportPiano
                        keys={player.keys}
                        hands={scoreView.hands}
                        onKeys={player.setKeys}
                        onHands={(hands: boolean) => setScoreView(settingsStore, { hands })}
                        stage={{
                          angle: scoreView.angle,
                          onAngle: (angle) => setScoreView(settingsStore, { angle }),
                          handsOnKeys: scoreView.handsOnKeys,
                          onHandsOnKeys: (handsOnKeys) =>
                            setScoreView(settingsStore, { handsOnKeys }),
                        }}
                        range={{
                          value: scoreView.range,
                          keys: player.range,
                          onChange: (range) => setScoreView(settingsStore, { range }),
                        }}
                      />
                    }
                  />
                </div>
              </PlayerArea>
            )}
            {finished ? (
              <PlayedThrough
                open={doneOpen}
                onOpenChange={setDoneOpen}
                pass={finished}
                pickup={pickup}
                hands={t(`common:hands.${view.hands}`)}
                bestBefore={bestBefore}
                tempo={player.tempo}
                ownTempo={player.ownTempo}
                streak={daysInARow}
                onPractise={(bars) => {
                  // The weakest bars looped at 70 % of the score's tempo, as the song page's next step.
                  player.setLoop(bars)
                  player.setTempo(speedTempo(player.ownTempo, 0.7))
                }}
                onLoopBars={player.setLoop}
                onAgain={practice.play}
                onTryPlay={() => player.listenAt(player.tempo)}
              />
            ) : null}
            <HandsSheet
              open={handsOpen}
              onOpenChange={setHandsOpen}
              hands={view.hands}
              onHands={player.setHands}
            />
            <CountInBeat count={practice.counting} />
            <PlayerExport
              open={exporting}
              onOpenChange={setExporting}
              files={files}
              title={title}
            />
            {printing ? (
              <SongPrint
                view={shown}
                title={title}
                performance={performance}
                headings={headings}
                tempo={player.tempo}
                sheet={{
                  view: sheetView,
                  piano,
                  staffNames: names,
                  fingers: player.fingers,
                  names: player.names,
                  positions: player.positions,
                }}
                onDone={() => setPrinting(false)}
              />
            ) : null}
          </PlayerScreen>
        </div>
      </div>
    </div>
  )
}
