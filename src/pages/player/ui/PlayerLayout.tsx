import {
  ArrowUpDown,
  Hand,
  Hourglass,
  Layers,
  Play,
  Repeat,
  Volume2,
  type LucideIcon,
} from 'lucide-react'
import {
  useEffect,
  useEffectEvent,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
  type ReactNode,
} from 'react'
import { useTranslation } from 'react-i18next'
import { useSettingsStoreApi } from '@/entities/settings'
import { setScoreView } from '@/features/preferences'
import { useOpenShortcuts } from '@/features/shortcuts-help'
import {
  PLAYER_KEYS,
  PlayerArea,
  PlayerScreen,
  RhythmMeter,
  SongPlayerBar,
  useSongPlayerBarForm,
  foundChoices,
  SLOWER,
  speedTempo,
  useFoundActs,
  usePlayerShortcuts,
  ModePrompt,
  RecordingBar,
  type PlayerBarChoice,
  type PlayerBarPlayback,
  type PlayerBarRecord,
  type PlayerBarTranspose,
  type Popped,
  type PracticePlayer,
  type PracticeView,
} from '@/widgets/player'
import { ScoreViewSettings } from '@/widgets/player-setup'
import type { SheetViewChoice, SongHistory } from '@/widgets/score-view'
import { beatIsDotted, opensOnPickup, printedBarNumber } from '@piano/music'
import { Group, PlayButton, Rail, RailPanel, Row, ViewIcon } from '@piano/ui'
import { cn, LAPTOP, useCapWords, useMediaQuery, useShortcuts } from '@piano/ui/lib'
import { CountInBeat, RunSummary, useSongRun } from '@piano/ui/music'
import type { PlayerPanel } from '../model/player-search'
import type { LayoutRef } from '@/entities/piece'
import type { PrintedSong } from '../model/printed-song'
import { hiddenBars } from '../model/from-memory'
import {
  usePaceChoices,
  type GrowthChoice,
  type MemoryChoice,
  type TurnsChoice,
} from '../model/use-pace-choices'
import type { NamedLoop } from '../model/use-played-loops'
import { usePlayerPedals } from '../model/use-player-pedals'
import type { PlaysOn } from '../model/use-movements'
import type { NextSong } from '../model/use-next-song'
import { usePlayedRun } from '../model/use-played-run'
import { useSongPlaces } from '../model/use-song-places'
import { useShownMusic } from '../model/use-shown-music'
import { useSongMenu, type SongActions } from '../model/use-song-menu'
import { PlayerKeys } from './PlayerKeys'
import { PlayerPrint, PlayerScore, type MarkedScore } from './PlayerScore'
import { StreakLink } from './StreakLink'

const RAIL: readonly { readonly panel: Exclude<PlayerPanel, 'none'>; readonly icon: LucideIcon }[] =
  [
    { panel: 'versions', icon: Layers },
    { panel: 'view', icon: ViewIcon },
    { panel: 'audio', icon: Volume2 },
  ]

export function PlayerLayout({
  song,
  version,
  transpose,
  history,
  view,
  myPart,
  through,
  memory,
  loops,
  growth,
  turns,
  player,
  record,
  recording,
  actions,
  panels,
  marked,
  annotating,
  after,
  nextSong,
  bestBefore,
  onClose,
}: {
  song: PrintedSong
  version: string | undefined
  transpose: PlayerBarTranspose
  history: SongHistory | null
  view: PracticeView
  myPart: PlayerBarChoice | null
  through: PlaysOn
  memory: MemoryChoice
  loops: readonly NamedLoop[]
  growth: GrowthChoice
  turns: TurnsChoice
  player: PracticePlayer
  record: PlayerBarRecord
  recording: ComponentProps<typeof RecordingBar> | null
  actions: SongActions
  panels: {
    readonly open: PlayerPanel
    readonly onOpen: (panel: PlayerPanel) => void
    readonly versions: ReactNode
    readonly audio: ReactNode
    readonly sheet: ReactNode
  }
  marked: MarkedScore
  annotating: ReactNode
  after: ((view: SheetViewChoice, layout: LayoutRef) => ReactNode) | undefined
  nextSong: NextSong | null
  bestBefore: number | null
  onClose: () => void
}) {
  const { t } = useTranslation(['player', 'common'])
  const openShortcuts = useOpenShortcuts()
  const settings = useSettingsStoreApi()
  const laptop = useMediaQuery(LAPTOP)
  const barForm = useSongPlayerBarForm()
  const { title, performance } = song
  const { practice } = player
  const { playing } = practice.state
  const { needs, shown } = useShownMusic(performance)
  const pickup = opensOnPickup(performance.bars, performance.meter)
  const { mine } = practice.state
  const twoHands = useMemo(() => {
    if (mine) return false
    const hands = new Set(performance.notes.map((note) => note.hand))
    return hands.has('rh') && hands.has('lh')
  }, [performance, mine])
  const { hands: chosenHands } = view
  const { setHands } = player
  useEffect(() => {
    if (!twoHands && chosenHands !== 'both') setHands('both')
  }, [twoHands, chosenHands, setHands])
  const [printing, setPrinting] = useState(false)
  const print = () => setPrinting(true)
  useShortcuts(t('rail.view'), [{ label: t('print'), combo: PLAYER_KEYS.print, run: print }])
  const played = usePlayedRun({ title, view, player, performance })
  const places = useSongPlaces(song, player, !played.shown)
  const menu = useSongMenu(
    song,
    player.tempo,
    { ...actions, nextSong, toRandom: places.toRandom },
    print,
  )
  const acts = useFoundActs(menu.bar, history)
  const paceChoices = usePaceChoices(player, view, {
    myPart,
    twoHands,
    swings: !beatIsDotted(performance.meter),
    memory: shown === 'sheet' ? memory : null,
    loops,
    growth: view.mode === 'wait' ? growth : null,
    turns: view.mode === 'wait' ? turns : null,
    atTheEnd: nextSong && view.mode === 'listen' ? through : null,
  })
  const { hidden } = memory
  const at = player.performance.beatGroups[practice.state.beatGroup]?.bar ?? 0
  const missed = practice.state.slips[at] ? at : null
  const covered = useMemo(
    () =>
      hidden && playing && shown === 'sheet'
        ? hiddenBars(player.performance.bars.length, hidden, missed)
        : undefined,
    [hidden, playing, shown, player.performance, missed],
  )
  const fromMemory = view.mode !== 'listen' && covered !== undefined
  const unaided = fromMemory && covered.has(at)
  const [popped, setPopped] = useState<Popped | null>(null)
  const togglePlay = playing ? practice.stop : practice.play
  const playback: PlayerBarPlayback = {
    playing,
    resumes: recording === null,
    startLabel:
      practice.backBar === null
        ? t('common:goToStart')
        : t('playerBar.backToBar', {
            bar: printedBarNumber(player.performance.bars, practice.backBar, pickup),
          }),
    onStart: practice.back,
    onPlay: togglePlay,
    speed: player.tempo / player.ownTempo,
    onSpeed: (speed) => player.setTempo(speedTempo(player.ownTempo, speed)),
    click: player.click,
    onClick: player.setClick,
    loop: player.loop !== null,
    loopLabel: t(player.loop ? 'playerBar.stopLoop' : 'playerBar.loop'),
    onLoop: player.toggleLoop,
    keys: { start: PLAYER_KEYS.start, play: PLAYER_KEYS.play, loop: PLAYER_KEYS.loop },
  }
  const hearsBar = view.mode === 'wait' && recording === null && player.feedback !== null
  useShortcuts(
    t('shortcuts.group'),
    [{ label: t('hearBar'), combo: PLAYER_KEYS.hearBar, run: practice.hearBar }],
    { enabled: hearsBar && !played.shown },
  )
  const word = useCapWords()
  const found = [
    {
      id: 'play',
      label: t('shortcuts.playStop'),
      icon: Play,
      keys: word('Space'),
      run: togglePlay,
    },
    { id: 'loop', label: t('shortcuts.loop'), icon: Repeat, keys: 'R', run: player.toggleLoop },
    ...(hearsBar
      ? [{ id: 'hear-bar', label: t('hearBar'), icon: Volume2, run: practice.hearBar }]
      : []),
    {
      id: 'transpose',
      label: t('playerBar.transpose'),
      icon: ArrowUpDown,
      run: () => setPopped('transpose'),
    },
    { id: 'mode', label: t('playerBar.mode'), icon: Hourglass, run: () => setPopped('options') },
    ...(twoHands
      ? [{ id: 'hands', label: t('hands'), icon: Hand, run: () => setPopped('options') }]
      : []),
  ]
  const viewSettings = (
    <>
      <ScoreViewSettings
        view={shown}
        words={needs.lyrics !== 'words'}
        reasons={Object.fromEntries(
          Object.entries(needs).map(([each, need]) => [each, t(`needs.${need}`)]),
        )}
        onPick={(music) => setScoreView(settings, { music })}
      />
      {shown === 'sheet' ? panels.sheet : null}
    </>
  )
  const panelBody = { versions: panels.versions, view: viewSettings, audio: panels.audio }
  const rhythm = view.mode === 'rhythm'
  const prompting = player.feedback !== null || view.mode === 'wait'
  usePlayerShortcuts(player, view, onClose, played.shown ? played.dismiss : null)
  const songRun = useSongRun()
  const hardest = player.feedback?.kind === 'finished' ? player.feedback.hardest : null
  const listensNext = useRef(false)
  const listen = useEffectEvent(() => {
    if (!listensNext.current) return
    listensNext.current = false
    practice.play()
  })
  const { mode } = practice.state
  useEffect(() => {
    if (mode === 'listen') listen()
  }, [mode])
  const again = (then: () => void) => {
    played.dismiss()
    then()
    practice.play()
  }
  usePlayerPedals({
    performance,
    practice,
    play: played.shown ? () => again(() => undefined) : practice.play,
    loop: player.toggleLoop,
    hearBar: hearsBar ? practice.hearBar : undefined,
    playsOnly: played.shown !== null,
  })
  if (played.shown)
    return (
      <div className="flex min-h-screen-free flex-col">
        <RunSummary
          {...songRun({
            ...played.shown,
            ...(rhythm ? {} : { best: bestBefore, ownTempo: player.ownTempo }),
            bars: {
              marks: performance.bars,
              pickup,
              onLoop: (bars) => again(() => player.setLoop(bars)),
            },
            onMistakes: (bars) =>
              again(() => {
                player.setLoop(hardest ?? bars)
                if (!rhythm) player.setTempo(speedTempo(player.ownTempo, SLOWER))
              }),
            onRetry: (tempo) => again(() => player.setTempo(tempo)),
            onListen: () => {
              listensNext.current = true
              played.dismiss()
              player.listenAt(player.tempo)
            },
            done: played.dismiss,
            foot: (
              <>
                {nextSong ? (
                  <div className="my-4 w-full">
                    <Group>
                      <Row
                        title={t('nextSong.inPlaylist', { playlist: nextSong.playlist })}
                        detail={nextSong.title}
                        opens
                        onClick={nextSong.open}
                      />
                    </Group>
                  </div>
                ) : null}
                <StreakLink />
              </>
            ),
          })}
          line={t('run.handsAndMode', {
            hands: t(`common:hands.${view.hands}`),
            mode: t(rhythm ? 'modes.rhythm.name' : 'modes.wait.name'),
          })}
        />
      </div>
    )
  return (
    <div data-player-screen="" className="flex min-h-0 flex-1 flex-col">
      <SongPlayerBar
        form={barForm}
        title={title}
        version={version}
        acts={menu.bar}
        playback={playback}
        practice={paceChoices}
        transpose={transpose}
        mode="practice"
        onPractice={() => undefined}
        onEdit={actions.edit}
        keysShown={player.keys}
        onKeysShown={player.setKeys}
        history={history}
        popped={popped}
        onPopped={setPopped}
        record={record}
        microphone={player.microphone}
        phone={{
          view: viewSettings,
          audio: panels.audio,
          places: [
            {
              key: 'versions',
              icon: Layers,
              label: t('rail.versions'),
              value: version,
              page: panels.versions,
            },
          ],
          more: menu.phone,
        }}
      />
      <div className="flex min-h-0 flex-1">
        {laptop ? (
          <Rail
            id="player-panels"
            label={t('common:panels')}
            places={RAIL.map(({ panel, icon }) => ({
              value: panel,
              label: t(`rail.${panel}`),
              icon,
            }))}
            value={panels.open === 'none' ? null : panels.open}
            onValue={(next) => panels.onOpen(next ?? 'none')}
            search={{
              actions: found,
              more: () => [...acts, ...places.found(), ...foundChoices(paceChoices)],
              onShortcuts: openShortcuts,
            }}
            panel={
              panels.open === 'none' ? null : (
                <RailPanel title={t(`rail.${panels.open}`)}>{panelBody[panels.open]}</RailPanel>
              )
            }
          />
        ) : null}
        <div className="flex min-h-0 min-w-0 flex-1 flex-col">
          <PlayerScreen aside={shown === 'diagrams' && playing} docked>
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
                <PlayerScore
                  song={song}
                  player={player}
                  covered={covered}
                  recording={recording !== null}
                  marked={marked}
                  after={after}
                />
              </div>
              <CountInBeat count={practice.counting} />
            </PlayerArea>
            {recording ? (
              <PlayerArea area="status" className="-mx-gutter">
                <RecordingBar {...recording} />
              </PlayerArea>
            ) : view.mode === 'listen' ? null : (
              <PlayerArea
                area="status"
                className={cn('-mx-gutter px-gutter text-center line-t', prompting && 'py-1')}
              >
                {rhythm ? (
                  <RhythmMeter run={practice.rhythm} />
                ) : (
                  <div
                    className={cn(
                      hearsBar &&
                        'mx-auto grid max-w-2xl px-2 grid-cols-[minmax(0,1fr)_2.75rem] items-center sm:grid-cols-[2.75rem_minmax(0,1fr)_2.75rem]',
                    )}
                  >
                    <div className="sm:col-start-2">
                      <ModePrompt
                        feedback={player.feedback}
                        unaided={unaided ? 'memory' : undefined}
                        className={prompting ? undefined : 'min-h-0 low-phone:min-h-0'}
                      />
                    </div>
                    {hearsBar ? (
                      <PlayButton
                        label={t('hearBar')}
                        playing={practice.hearing}
                        onPlay={practice.hearBar}
                        icon={Volume2}
                      />
                    ) : null}
                  </div>
                )}
              </PlayerArea>
            )}
            <PlayerKeys
              player={player}
              view={view}
              performance={performance}
              unaided={unaided}
              fromMemory={fromMemory}
            />
            {printing ? (
              <PlayerPrint song={song} player={player} onDone={() => setPrinting(false)} />
            ) : null}
          </PlayerScreen>
        </div>
      </div>
    </div>
  )
}
