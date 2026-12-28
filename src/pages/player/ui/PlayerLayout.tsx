import { useOpenShortcuts } from '@/features/shortcuts-help'
import { CountInBeat, ModePanel, ModeScreen, ViewIcon, RunResults } from '@piano/ui/music'
import {
  AudioWaveform,
  ArrowUpDown,
  Highlighter,
  Clock,
  History,
  Mic,
  Hand,
  Hourglass,
  Layers,
  Play,
  Repeat,
  Volume2,
  type LucideIcon,
} from 'lucide-react'
import { SWING_FEELS } from '@/shared/lib/schedule'
import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import {
  useStaffNames,
  type LayoutFormat,
  type NotationRules,
  type SheetHeader,
  type StaffName,
  type LayoutRef,
} from '@/entities/piece'
import { selectScoreView, useSettings, useSettingsStoreApi } from '@/entities/settings'
import { setScoreView } from '@/features/preferences'
import { selectDays, streak, useProgress } from '@/entities/progress'
import { useToday } from '@/widgets/practice-days'
import { LiveHands, LiveKeyboard } from '@/features/playback'
import { cn, LANDSCAPE_PHONE, LAPTOP, useMediaQuery } from '@piano/ui/lib'
import type { Performance } from '@piano/music/arrangement'
import { useShortcuts } from '@piano/ui/lib'
import { opensOnPickup, TICKS_PER_BEAT, HANDS } from '@piano/music'
import { Button, Rail, RailButton, RailPanel, type MenuAction, type MenuItem } from '@piano/ui'
import {
  PhoneSongPlayerBar,
  SongPlayerBar,
  type PlayerBarChoice,
  type PlayerBarPlayback,
  type PlayerBarRecord,
  type PlayerBarTranspose,
  type PhonePlace,
  type Popped,
  PlayerArea,
  PlayerScreen,
  PLAYER_KEYS,
  usePlayerShortcuts,
  WaitModePrompt,
  PlayedThrough,
  RhythmMeter,
  TapPad,
  speedTempo,
  type PracticePlayer,
  type PracticeView,
} from '@/widgets/player'
import {
  SongChartView,
  shownView,
  viewNeeds,
  ScoreLayouts,
  ScoreLayoutShown,
  PlayableScore,
  type SheetLayouts,
  type SongHistory,
  SongPrint,
  type SheetViewChoice,
} from '@/widgets/score-view'
import { useSheetLayout, ScoreViewSettings } from '@/widgets/player-setup'
import { rhythmResult } from '../model/rhythm-result'
import { useChordKeys } from '../model/use-chord-keys'
import { usePlayedRun } from '../model/use-played-run'
import { usePlayerFiles } from '../model/use-player-files'
import {
  useExportItems,
  type ExportLayout,
  type GraphicsFormat,
  type MusicXmlFormat,
} from '@/features/files'
import type { PlayerPanel } from '../model/player-search'
import type { ScoreAnnotation, StaffId, TextStyles } from '@piano/music/notation'

const NO_HEADINGS: readonly string[] = []
const NO_STAVES: readonly { readonly name?: StaffName }[] = []
const NO_ACTS_MORE: readonly MenuAction[] = []

const RAIL: readonly { readonly panel: Exclude<PlayerPanel, 'none'>; readonly icon: LucideIcon }[] =
  [
    { panel: 'versions', icon: Layers },
    { panel: 'view', icon: ViewIcon },
    { panel: 'audio', icon: Volume2 },
  ]

const KEYS_PX: Readonly<Record<'phone' | 'side' | 'laptop', number>> = {
  phone: 164,
  side: 96,
  laptop: 217,
}

export function PlayerLayout({
  title,
  credits,
  after,
  layout,
  notation,
  styles,
  onClose,
  view,
  player,
  performance,
  headings = NO_HEADINGS,
  versions,
  changedBars,
  onEdit,
  piano = true,
  staves = NO_STAVES,
  recordings,
  record,
  musicXml,
  lyrics,
  graphics,
  layoutFiles,
  share,
  duplicate,
  display,
  parts,
  myPart,
  swings,
  audio,
  moreActs = NO_ACTS_MORE,
  annotations,
  annotating,
  onStaff,
  bestBefore = null,
  version,
  transpose,
  history,
  panel,
  onPanel,
  layouts,
}: {
  layouts?: SheetLayouts | undefined
  panel: PlayerPanel
  onPanel(panel: PlayerPanel): void
  version?: string | undefined
  transpose?: PlayerBarTranspose | undefined
  history?: SongHistory | null
  bestBefore?: number | null
  annotations?: readonly ScoreAnnotation[] | undefined
  annotating?: ReactNode
  onStaff?: ((staff: StaffId) => void) | undefined
  moreActs?: readonly MenuAction[]
  swings: boolean
  audio: ReactNode
  piano?: boolean
  staves?: readonly { readonly name?: StaffName }[]
  recordings?: { readonly count: number; readonly onSelect: () => void } | undefined
  record: PlayerBarRecord
  title: string
  credits?: SheetHeader | undefined
  after?: ((view: SheetViewChoice) => ReactNode) | undefined
  layout?: LayoutFormat | undefined
  notation?: NotationRules | undefined
  styles?: TextStyles | undefined
  onClose: () => void
  view: PracticeView
  player: PracticePlayer
  performance: Performance
  headings?: readonly string[]
  versions: ReactNode
  changedBars?: readonly number[] | undefined
  onEdit?: (() => void) | undefined
  musicXml?: ((format?: MusicXmlFormat) => void) | undefined
  lyrics?: (() => void) | undefined
  graphics?: ((format: GraphicsFormat, ref?: LayoutRef) => void) | undefined
  layoutFiles?: readonly ExportLayout[] | undefined
  share?: { readonly onSelect: () => void } | undefined
  duplicate?: (() => void) | undefined
  display?: ReactNode
  parts?: ReactNode
  myPart?: ReactNode
}) {
  const { t } = useTranslation(['player', 'songs', 'settings', 'music', 'common', 'piece'])
  const openShortcuts = useOpenShortcuts()
  const { practice } = player
  const scoreView = useSettings(selectScoreView)
  const { hidden } = player
  const washed = useMemo(
    () =>
      changedBars &&
      player.performance.bars.flatMap((bar, index) =>
        changedBars.includes(bar.written ?? index) ? [index] : [],
      ),
    [changedBars, player.performance],
  )
  const { layout: sheetLayout } = useSheetLayout()
  const sheetView = useMemo(
    () => ({ ...scoreView, layout: sheetLayout, hidden }),
    [scoreView, sheetLayout, hidden],
  )
  const names = useStaffNames(staves)
  const needs = useMemo(() => viewNeeds(performance), [performance])
  const pickup = opensOnPickup(performance.bars, performance.meter)
  const shown = shownView(scoreView.music, needs)
  const twoHands = useMemo(() => {
    const hands = new Set(performance.notes.map((note) => note.hand))
    return hands.has('rh') && hands.has('lh')
  }, [performance])
  const { hands: chosenHands } = view
  const { setHands } = player
  useEffect(() => {
    if (!twoHands && chosenHands !== 'both') setHands('both')
  }, [twoHands, chosenHands, setHands])
  usePlayerShortcuts(player, view, onClose)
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
  const [printing, setPrinting] = useState(false)
  useShortcuts(t('shortcuts.group'), [
    { label: t('print'), combo: PLAYER_KEYS.print, run: () => setPrinting(true) },
  ])
  const settingsStore = useSettingsStoreApi()
  const playing = practice.state.playing
  const laptop = useMediaQuery(LAPTOP)
  const side = useMediaQuery(LANDSCAPE_PHONE)
  const keysPx = KEYS_PX[laptop ? 'laptop' : side ? 'side' : 'phone']
  const files = usePlayerFiles({
    music: { performance, title, tempo: player.tempo },
    staves: names,
    musicXml,
    lyrics,
    graphics,
    layouts: layoutFiles,
    piano,
  })
  const exportItems = useExportItems()(files)
  const barActs: MenuItem[] = (
    [
      ...(recordings
        ? [
            {
              key: 'recordings',
              group: 'song',
              label: t('playerBar.recordings'),
              value: String(recordings.count),
              onSelect: recordings.onSelect,
            },
          ]
        : []),
      ...(duplicate
        ? [
            {
              key: 'duplicate',
              group: 'file',
              label: t('piece:settings.duplicate'),
              onSelect: duplicate,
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
  const chordKeys = useChordKeys(
    performance,
    practice.state,
    shown !== 'sheet' && view.keys !== true,
  )
  const cursorTick = performance.beatGroups[practice.state.beatGroup]?.tick ?? 0
  const rhythm = view.mode === 'rhythm'
  const tapped = practice.rhythm?.last?.verdict ?? null
  const keys = rhythm ? (
    <PlayerArea area="keys" className="-mx-gutter shadow-[0_-1px_0_var(--color-border)]">
      <TapPad
        height={keysPx}
        verdict={tapped}
        keysHint={laptop}
        onTap={(pageTime) => (playing ? practice.tap(pageTime, null) : practice.play())}
      />
    </PlayerArea>
  ) : !player.keys ? null : (
    <PlayerArea area="keys" className="-mx-gutter shadow-[0_-1px_0_var(--color-border)]">
      {scoreView.hands ? (
        <LiveHands
          height={keysPx}
          notes={performance.notes}
          perSecond={(player.shownTempo * TICKS_PER_BEAT) / 60}
          now={() => practice.clock?.() ?? cursorTick}
          playing={practice.clock !== null}
          onKeyPress={player.tapKey}
          spacePedal={false}
          marks={player.marks}
          wrong={player.wrong}
          faded={player.practised === 'both' ? null : player.practised === 'rh' ? 'lh' : 'rh'}
          range={{ low: player.range.from, high: player.range.to }}
          angle={scoreView.angle}
          onAngle={(angle) => setScoreView(settingsStore, { angle })}
          handsShown={scoreView.handsOnKeys}
          onShowKeys={() => setScoreView(settingsStore, { hands: false })}
        />
      ) : (
        <LiveKeyboard
          height={keysPx}
          range={player.range}
          inView={chordKeys ? chordKeys.inView : player.inView}
          fitInView
          marks={chordKeys?.marks ?? player.marks}
          wrong={player.wrong}
          outlined={chordKeys || !playing ? undefined : player.pedalKeys}
          onKeyPress={player.tapKey}
          spacePedal={false}
        />
      )}
    </PlayerArea>
  )
  const [popped, setPopped] = useState<Popped | null>(null)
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
            label: t('playerBar.transpose'),
            icon: ArrowUpDown,
            run: () => setPopped('transpose'),
          },
        ]
      : []),
    { id: 'mode', label: t('playerBar.mode'), icon: Hourglass, run: () => setPopped('options') },
    ...(twoHands
      ? [{ id: 'hands', label: t('hands'), icon: Hand, run: () => setPopped('options') }]
      : []),
  ]
  const phoneMore: PhonePlace[] = [
    ...(recordings
      ? [
          {
            key: 'recordings',
            icon: Mic,
            label: t('playerBar.recordings'),
            value: String(recordings.count),
            onSelect: recordings.onSelect,
            opens: true,
          },
        ]
      : []),
    ...(history
      ? [
          {
            key: 'history',
            icon: History,
            label: t('history.title'),
            value: history.when,
            page: undefined,
            onSelect: history.open,
          },
        ]
      : []),
    ...moreActs.map((act) => ({
      key: act.key,
      icon: act.icon ?? Highlighter,
      label: act.label,
      onSelect: act.onSelect,
    })),
  ]
  const viewBody = (
    <>
      <ScoreViewSettings
        view={shown}
        words={needs.lyrics !== 'words'}
        reasons={Object.fromEntries(
          Object.entries(needs).map(([view, need]) => [view, t(`needs.${need}`)]),
        )}
        onPick={(music) => setScoreView(settingsStore, { music })}
      />
      {shown === 'sheet' ? (
        <>
          {display}
          {parts}
        </>
      ) : (
        myPart
      )}
    </>
  )
  const fold = () => onPanel('none')
  const panelBody =
    panel === 'versions' ? (
      <RailPanel title={t('rail.versions')} onFold={fold}>
        {versions}
      </RailPanel>
    ) : panel === 'view' ? (
      <RailPanel title={t('rail.view')} onFold={fold}>
        {viewBody}
      </RailPanel>
    ) : panel === 'audio' ? (
      <RailPanel title={t('rail.audio')} onFold={fold}>
        {audio}
      </RailPanel>
    ) : null
  const barPlayback: PlayerBarPlayback = {
    playing,
    resumes: true,
    onStart: () => practice.jumpToBeatGroup(0),
    onPlay: playing ? practice.stop : practice.play,
    speed: player.tempo / player.ownTempo,
    onSpeed: (speed) => player.setTempo(speedTempo(player.ownTempo, speed)),
    click: player.click,
    onClick: player.setClick,
    loop: player.loop !== null,
    loopLabel: t(player.loop ? 'playerBar.stopLoop' : 'playerBar.loop'),
    onLoop: player.toggleLoop,
    keys: { start: PLAYER_KEYS.start, play: PLAYER_KEYS.play, loop: PLAYER_KEYS.loop },
  }
  const paceChoices: readonly PlayerBarChoice[] = [
    {
      key: 'mode',
      icon: Hourglass,
      label: t('playerBar.mode'),
      options: [
        {
          value: 'listen',
          label: t('playerBar.listen'),
          chosen: view.mode === 'listen',
          pick: () => player.listenAt(player.tempo),
        },
        {
          value: 'wait',
          label: t('playerBar.wait'),
          chosen: view.mode === 'wait',
          pick: () => player.setMode('wait'),
        },
        {
          value: 'rhythm',
          label: t('playerBar.rhythm'),
          chosen: view.mode === 'rhythm',
          pick: () => player.setMode('rhythm'),
        },
      ],
    },
    ...(twoHands
      ? [
          {
            key: 'hands',
            icon: Hand,
            label: t('hands'),
            options: HANDS.map((hands) => ({
              value: hands,
              label: t(`common:hands.${hands}`),
              chosen: view.hands === hands,
              pick: () => player.setHands(hands),
            })),
          },
        ]
      : []),
    ...(swings
      ? [
          {
            key: 'swing',
            icon: AudioWaveform,
            label: t('swing.label'),
            info: t('swing.about'),
            options: SWING_FEELS.map((feel) => ({
              value: feel,
              label: t(`swing.${feel}`),
              chosen: view.swing === feel,
              pick: () => player.setSwing(feel),
            })),
          },
        ]
      : []),
  ]
  const rhythmDone =
    rhythm && practice.state.outcome === 'finished' && practice.rhythm !== null
      ? practice.rhythm
      : null
  const rhythmPlayed = useMemo(
    () =>
      rhythmDone
        ? {
            title,
            tempo: player.tempo,
            chords: [],
            ...rhythmResult(performance, rhythmDone),
          }
        : null,
    [rhythmDone, title, player.tempo, performance],
  )
  const played = usePlayedRun(practice.state.passes, rhythmPlayed)
  const keysShown = player.keys ? (scoreView.hands ? 'hands' : 'keys') : 'off'
  const onKeysShown = (next: 'hands' | 'keys' | 'off') => {
    player.setKeys(next !== 'off')
    if (next !== 'off') setScoreView(settingsStore, { hands: next === 'hands' })
  }
  const again = (then: () => void) => {
    played.dismiss()
    then()
    practice.play()
  }
  if (played.shown)
    return (
      <div className="flex min-h-screen-free flex-col px-4 lg:px-14">
        <RunResults
          run={played.shown.run}
          best={played.shown.best}
          attempt={played.shown.attempt}
          onMistakes={(bars) => again(() => player.setLoop(bars))}
          onRetry={(tempo) => again(() => player.setTempo(tempo))}
          done={played.dismiss}
        />
      </div>
    )
  return (
    <ModeScreen mode="practice" data-player-screen="" className="flex min-h-0 flex-1 flex-col">
      {laptop ? (
        <div className="z-20">
          <SongPlayerBar
            title={title}
            version={version}
            acts={barActs}
            playback={barPlayback}
            practice={paceChoices}
            transpose={transpose}
            mode="practice"
            onPractice={() => undefined}
            onEdit={onEdit}
            keysShown={keysShown}
            onKeysShown={onKeysShown}
            end={
              history ? (
                <>
                  <Button
                    icon={Clock}
                    label={t('player:history.open', { when: history.when })}
                    onClick={history.open}
                  >
                    <span className="max-xl:hidden">
                      {t('player:history.saved', { when: history.when })}
                    </span>
                  </Button>
                  {history.layer}
                </>
              ) : null
            }
            popped={popped}
            onPopped={setPopped}
            record={record}
            microphone={player.microphone}
          />
        </div>
      ) : (
        <PhoneSongPlayerBar
          title={title}
          playback={barPlayback}
          practice={paceChoices}
          audio={audio}
          transpose={transpose}
          mode="practice"
          onPractice={() => undefined}
          onEdit={onEdit}
          keysShown={keysShown}
          onKeysShown={onKeysShown}
          view={viewBody}
          places={[
            {
              key: 'versions',
              icon: Layers,
              label: t('rail.versions'),
              value: version,
              page: versions,
            },
          ]}
          moreRows={phoneMore}
          fileActs={barActs.filter((act) => act.group === 'file')}
          record={record}
          microphone={player.microphone}
        />
      )}
      {laptop ? null : history?.layer}
      <ModePanel mode="practice" className="flex min-h-0 flex-1">
        {laptop ? (
          <Rail
            label={t('common:panels')}
            value={panel === 'none' ? null : panel}
            search={{ actions: acts, onShortcuts: openShortcuts }}
            panel={panelBody}
          >
            {RAIL.map((each) => (
              <RailButton
                key={each.panel}
                label={t(`rail.${each.panel}`)}
                icon={each.icon}
                value={each.panel}
                onClick={() => onPanel(panel === each.panel ? 'none' : each.panel)}
              />
            ))}
          </Rail>
        ) : null}
        <div className="flex min-h-0 min-w-0 flex-1 flex-col">
          <PlayerScreen aside={shown === 'diagrams' && practice.state.playing} docked>
            <PlayerArea
              area="sheet"
              className={cn(
                'relative flex min-h-0 flex-col',
                laptop && '[--float-room:1rem]',
                shown !== 'sheet' && 'lg:px-6',
              )}
            >
              {annotating}
              <div className="min-h-0 min-w-0 flex-1">
                {shown === 'sheet' ? (
                  <ScoreLayouts
                    layouts={layouts}
                    format={layout}
                    sheet={(format, laidOut) => (
                      <ScoreLayoutShown layout={format} notation={notation} styles={styles}>
                        <PlayableScore
                          view={sheetView}
                          piano={piano}
                          staffNames={names}
                          title={title}
                          credits={credits}
                          layout={format}
                          after={after?.(sheetView)}
                          laidOut={laidOut}
                          performance={player.performance}
                          headings={headings}
                          current={practice.state.beatGroup}
                          loop={player.loop}
                          washed={washed}
                          fingers={player.fingers}
                          names={player.names}
                          positions={player.positions}
                          muted={player.muted}
                          onJump={practice.jumpToBeatGroup}
                          playing={practice.state.playing}
                          onLoopChange={player.setLoop}
                          annotations={scoreView.annotations ? annotations : undefined}
                          onStaff={onStaff}
                          verdicts={player.verdicts}
                        />
                      </ScoreLayoutShown>
                    )}
                  />
                ) : (
                  <SongChartView
                    view={shown}
                    title={title}
                    credits={credits}
                    performance={performance}
                    headings={headings}
                    beatGroup={practice.state.beatGroup}
                    clock={practice.clock}
                    playing={practice.state.playing}
                    onJump={practice.jumpToBeatGroup}
                    loop={player.loop}
                    onLoopChange={player.setLoop}
                    words={scoreView.lyrics}
                    diagramsStrip={scoreView.diagramsStrip}
                    lyricsStrip={scoreView.lyricsStrip}
                    pinned={scoreView.pinned}
                    textSize={scoreView.textSize}
                  />
                )}
              </div>
            </PlayerArea>
            {view.mode !== 'listen' ? (
              <PlayerArea
                area="status"
                className={cn(
                  'text-center',
                  player.feedback !== null && 'py-1 landscape-phone:py-0',
                )}
              >
                {rhythm ? (
                  <RhythmMeter run={practice.rhythm} />
                ) : (
                  <WaitModePrompt feedback={player.feedback} />
                )}
              </PlayerArea>
            ) : null}
            {keys}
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
                  player.setLoop(bars)
                  player.setTempo(speedTempo(player.ownTempo, 0.7))
                }}
                onLoopBars={player.setLoop}
                onAgain={practice.play}
                onTryPlay={() => player.listenAt(player.tempo)}
              />
            ) : null}
            <CountInBeat count={practice.counting} />
            {printing ? (
              <ScoreLayouts
                layouts={layouts && { ...layouts, beside: undefined, onMain: undefined }}
                format={layout}
                sheet={(format, laidOut) => (
                  <ScoreLayoutShown layout={format} notation={notation} styles={styles}>
                    <SongPrint
                      view={shown}
                      title={title}
                      credits={credits}
                      performance={performance}
                      headings={headings}
                      tempo={player.tempo}
                      sheet={{
                        view: sheetView,
                        piano,
                        staffNames: names,
                        laidOut,
                        fingers: player.fingers,
                        names: player.names,
                        positions: player.positions,
                      }}
                      onDone={() => setPrinting(false)}
                    />
                  </ScoreLayoutShown>
                )}
              />
            ) : null}
          </PlayerScreen>
        </div>
      </ModePanel>
    </ModeScreen>
  )
}
