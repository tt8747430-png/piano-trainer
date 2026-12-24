import {
  ArrowUpDown,
  Download,
  Highlighter,
  History,
  Mic,
  Eye,
  Hand,
  Hourglass,
  Layers,
  Play,
  Printer,
  Repeat,
  SlidersHorizontal,
  Volume2,
  type LucideIcon,
} from 'lucide-react'
import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { HANDS } from '@/shared/lib/schedule'
import {
  fullLayout,
  notationStyleOf,
  useStaffNames,
  type LayoutFormat,
  type NotationRules,
  type SheetHeader,
  type StaffName,
  type LayoutRef,
} from '@/entities/piece'
import {
  NotationStyleShown,
  ChordPrintStyle,
  MovesShown,
  AnswersHidden,
  ChordsBetween,
  TempoLookShown,
  TranslatedVerses,
  NO_MOVES,
} from '@/shared/ui/score'
import { selectScoreView, useSettings, useSettingsStoreApi } from '@/entities/settings'
import { setScoreView } from '@/features/preferences'
import { selectDays, streak, useProgress } from '@/entities/progress'
import { useToday } from '@/widgets/practice-days'
import { useHeldKeys, LiveKeyboard } from '@/features/playback'
import { cn, LANDSCAPE_PHONE, LAPTOP, useMediaQuery } from '@/shared/lib'
import type { Performance } from '@/shared/lib/arrangement'
import { opensOnPickup, TICKS_PER_BEAT } from '@/shared/lib/music'
import {
  CountInBeat,
  ModePanel,
  ModeScreen,
  PageStyles,
  Rail,
  RailButton,
  RailPanel,
  type MenuAction,
  type MenuItem,
  ViewIcon,
  PianoHands,
} from '@/shared/ui'
import { RailActions } from '@/features/shortcuts-help'
import {
  PhoneScoreBand,
  ScoreBand,
  type BandChoice,
  type BandPlayback,
  type BandRecord,
  type BandTranspose,
  type PhonePlace,
  type Popped,
  PlayerArea,
  PlayerScreen,
  PLAYER_KEYS,
  usePlayerShortcuts,
  WaitLine,
  PlayedThrough,
  RhythmMeter,
  RunResults,
  TapPad,
  speedTempo,
  type PracticePlayer,
  type PracticeView,
} from '@/widgets/player'
import {
  ChordView,
  shownView,
  viewNeeds,
  HistoryPill,
  LaidSheets,
  SheetMusic,
  type SheetLayouts,
  type SongHistory,
  SongPrint,
  type SheetViewChoice,
} from '@/widgets/score-view'
import {
  PlayerPlayback,
  ViewPanel,
  ViewSection,
  SettingsExtrasContext,
  SettingsPanelContext,
  type SettingsExtras,
  type SettingsPageRow,
} from '@/widgets/player-setup'
import { rhythmResult } from '../model/rhythm-result'
import { useChordKeys } from '../model/use-chord-keys'
import { usePlayedRun } from '../model/use-played-run'
import { PlayerExport } from './PlayerExport'
import { usePlayerFiles } from '../model/use-player-files'
import {
  useExportItems,
  type ExportLayout,
  type GraphicsFormat,
  type MusicXmlFormat,
} from '@/features/files'
import type { PlayerPanel } from '../model/player-search'
import { SongHead } from './SongHead'
import type { ScoreAnnotation, TextStyles } from '@/shared/lib/notation'

const NO_HEADINGS: readonly string[] = []
const NO_STAVES: readonly { readonly name?: StaffName }[] = []
const NO_ACTS_MORE: readonly MenuAction[] = []
const NO_PAGES: readonly SettingsPageRow[] = []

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
  about,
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
  setup,
  versions,
  changedBars,
  pages: musicPages = NO_PAGES,
  onEdit,
  piano = true,
  staves = NO_STAVES,
  recordings,
  record,
  musicXml,
  graphics,
  layoutFiles,
  share,
  duplicate,
  display,
  parts,
  playback,
  audio,
  moreActs = NO_ACTS_MORE,
  annotations,
  annotating,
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
  transpose?: BandTranspose | undefined
  history?: SongHistory | null
  bestBefore?: number | null
  annotations?: readonly ScoreAnnotation[] | undefined
  annotating?: ReactNode
  moreActs?: readonly MenuAction[]
  playback?: ReactNode
  audio?: ReactNode
  piano?: boolean
  staves?: readonly { readonly name?: StaffName }[]
  recordings?: { readonly count: number; readonly onSelect: () => void } | undefined
  record: BandRecord
  title: string
  about?: readonly string[] | undefined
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
  setup: ReactNode
  versions?: ReactNode
  changedBars?: readonly number[] | undefined
  pages?: readonly SettingsPageRow[]
  onEdit?: (() => void) | undefined
  musicXml?: ((format?: MusicXmlFormat) => void) | undefined
  graphics?: ((format: GraphicsFormat, ref?: LayoutRef) => void) | undefined
  layoutFiles?: readonly ExportLayout[] | undefined
  share?: { readonly onSelect: () => void } | undefined
  duplicate?: (() => void) | undefined
  display?: ReactNode
  parts?: ReactNode
}) {
  const { t } = useTranslation(['player', 'songs', 'settings', 'music', 'common', 'piece'])
  const { practice } = player
  const scoreView = useSettings(selectScoreView)
  const held = useHeldKeys()
  const { hidden } = player
  const washed = useMemo(
    () =>
      changedBars &&
      player.performance.bars.flatMap((bar, index) =>
        changedBars.includes(bar.written ?? index) ? [index] : [],
      ),
    [changedBars, player.performance],
  )
  const sheetView = useMemo(() => ({ ...scoreView, hidden }), [scoreView, hidden])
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
  const [exporting, setExporting] = useState(false)
  const settingsStore = useSettingsStoreApi()
  const playing = practice.state.playing
  const laptop = useMediaQuery(LAPTOP)
  const side = useMediaQuery(LANDSCAPE_PHONE)
  const keysPx = KEYS_PX[laptop ? 'laptop' : side ? 'side' : 'phone']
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
    graphics,
    layouts: layoutFiles,
    piano,
  })
  const exportItems = useExportItems()(files)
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
    acts: [],
  }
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
  const phoneMore: PhonePlace[] = [
    ...(recordings
      ? [
          {
            key: 'recordings',
            icon: Mic,
            label: t('band.recordings'),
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
      <ViewPanel
        view={shown}
        words={needs.lyrics !== 'words'}
        reasons={Object.fromEntries(
          Object.entries(needs).map(([view, need]) => [view, t(`needs.${need}`)]),
        )}
        onPick={(music) => setScoreView(settingsStore, { music })}
      />
      {display}
      {parts}
    </>
  )
  const fold = () => onPanel('none')
  const panelBody =
    panel === 'versions' && versions ? (
      <RailPanel title={t('rail.versions')} onFold={fold}>
        {versions}
      </RailPanel>
    ) : panel === 'versions' ? (
      <SettingsPanelContext value={{ title: t('rail.versions'), onFold: fold }}>
        <SettingsExtrasContext value={extras}>{setup}</SettingsExtrasContext>
      </SettingsPanelContext>
    ) : panel === 'view' ? (
      <RailPanel title={t('rail.view')} onFold={fold}>
        {viewBody}
      </RailPanel>
    ) : panel === 'audio' ? (
      <RailPanel title={t('rail.audio')} onFold={fold}>
        {audio ?? <PlayerPlayback>{playback}</PlayerPlayback>}
      </RailPanel>
    ) : null
  const bandPlayback: BandPlayback = {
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
    keys: { start: PLAYER_KEYS.start, play: PLAYER_KEYS.play, loop: PLAYER_KEYS.loop },
  }
  const paceChoices: readonly BandChoice[] = [
    {
      key: 'mode',
      icon: Hourglass,
      label: t('band.mode'),
      options: [
        {
          value: 'listen',
          label: t('band.listen'),
          chosen: view.mode === 'listen',
          pick: () => player.listenAt(player.tempo),
        },
        {
          value: 'wait',
          label: t('band.wait'),
          chosen: view.mode === 'wait',
          pick: () => player.setMode('wait'),
        },
        {
          value: 'rhythm',
          label: t('band.rhythm'),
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
          <ScoreBand
            title={title}
            version={version}
            acts={bandActs}
            playback={bandPlayback}
            practice={paceChoices}
            transpose={transpose}
            mode="practice"
            onPractice={() => undefined}
            onEdit={onEdit}
            keysShown={keysShown}
            onKeysShown={onKeysShown}
            end={history ? <HistoryPill history={history} /> : null}
            popped={popped}
            onPopped={setPopped}
            record={record}
            microphone={player.microphone}
          />
        </div>
      ) : (
        <PhoneScoreBand
          title={title}
          playback={bandPlayback}
          practice={paceChoices}
          audio={audio ?? <PlayerPlayback>{playback}</PlayerPlayback>}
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
              page: versions ?? (
                <SettingsPanelContext value={{ title: t('rail.versions') }}>
                  <SettingsExtrasContext value={extras}>{setup}</SettingsExtrasContext>
                </SettingsPanelContext>
              ),
            },
          ]}
          moreRows={phoneMore}
          fileActs={bandActs.filter((act) => act.group === 'file')}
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
            foot={<RailActions actions={acts} />}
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
        <div className="flex min-h-0 min-w-0 flex-1 flex-col lg:px-6">
          <PlayerScreen aside={shown === 'diagrams' && practice.state.playing} docked>
            <PlayerArea area="sheet" className={cn('relative', laptop && '[--float-room:1rem]')}>
              {annotating}
              {shown === 'sheet' ? (
                <LaidSheets
                  layouts={layouts}
                  format={layout}
                  sheet={(format, laidOut) => (
                    <PageStyles value={[styles, fullLayout(format).styles]}>
                      <NotationStyleShown value={notationStyleOf(notation, format)}>
                        <ChordPrintStyle value={fullLayout(format).chordPrint}>
                          <MovesShown value={format?.moves ?? NO_MOVES}>
                            <ChordsBetween value={fullLayout(format).chordPlace === 'between'}>
                              <TempoLookShown value={fullLayout(format).tempoLook}>
                                <AnswersHidden value={fullLayout(format).answers === 'hidden'}>
                                  <TranslatedVerses value={fullLayout(format).translations}>
                                    <SheetMusic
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
                                      verdicts={player.verdicts}
                                    />
                                  </TranslatedVerses>
                                </AnswersHidden>
                              </TempoLookShown>
                            </ChordsBetween>
                          </MovesShown>
                        </ChordPrintStyle>
                      </NotationStyleShown>
                    </PageStyles>
                  )}
                />
              ) : (
                <ChordView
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
            </PlayerArea>
            {view.mode !== 'listen' ? (
              <PlayerArea
                area="status"
                className={cn(
                  'text-center landscape-phone:max-w-[45vw] landscape-phone:self-center',
                  player.feedback !== null && 'py-1 landscape-phone:py-0',
                )}
              >
                {rhythm ? (
                  <RhythmMeter run={practice.rhythm} />
                ) : (
                  <WaitLine feedback={player.feedback} />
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
            <PlayerExport
              open={exporting}
              onOpenChange={setExporting}
              files={files}
              title={title}
            />
            {printing ? (
              <PageStyles value={[styles, fullLayout(layout).styles]}>
                <NotationStyleShown value={notationStyleOf(notation, layout)}>
                  <ChordPrintStyle value={fullLayout(layout).chordPrint}>
                    <MovesShown value={layout?.moves ?? NO_MOVES}>
                      <ChordsBetween value={fullLayout(layout).chordPlace === 'between'}>
                        <TempoLookShown value={fullLayout(layout).tempoLook}>
                          <AnswersHidden value={fullLayout(layout).answers === 'hidden'}>
                            <TranslatedVerses value={fullLayout(layout).translations}>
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
                            </TranslatedVerses>
                          </AnswersHidden>
                        </TempoLookShown>
                      </ChordsBetween>
                    </MovesShown>
                  </ChordPrintStyle>
                </NotationStyleShown>
              </PageStyles>
            ) : null}
          </PlayerScreen>
        </div>
      </ModePanel>
    </ModeScreen>
  )
}
