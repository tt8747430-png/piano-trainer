import { Tabs } from '@base-ui/react/tabs'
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
import { useEffect, useMemo, useState, type ReactNode } from 'react'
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
  speedTempo,
  usePlayerShortcuts,
  WaitModePrompt,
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
import { Rail, RailPanel, TabPanel, ViewIcon } from '@piano/ui'
import { cn, LAPTOP, useMediaQuery, useShortcuts } from '@piano/ui/lib'
import { CountInBeat, RunSummary } from '@piano/ui/music'
import type { PlayerPanel } from '../model/player-search'
import type { PrintedSong } from '../model/printed-song'
import { rhythmResult } from '../model/rhythm-result'
import { usePaceChoices } from '../model/use-pace-choices'
import { usePlayedRun } from '../model/use-played-run'
import { useShownMusic } from '../model/use-shown-music'
import { useSongMenu, type SongActions } from '../model/use-song-menu'
import { PassDone } from './PassDone'
import { PlayerKeys } from './PlayerKeys'
import { PlayerPrint, PlayerScore, type MarkedScore } from './PlayerScore'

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
  player,
  record,
  actions,
  panels,
  marked,
  annotating,
  after,
  bestBefore,
  onClose,
}: {
  song: PrintedSong
  version: string | undefined
  transpose: PlayerBarTranspose
  history: SongHistory | null
  view: PracticeView
  player: PracticePlayer
  record: PlayerBarRecord
  actions: SongActions
  panels: {
    readonly open: PlayerPanel
    readonly onOpen: (panel: PlayerPanel) => void
    readonly versions: ReactNode
    readonly audio: ReactNode
    readonly sheet: ReactNode
    readonly chart: ReactNode
  }
  marked: MarkedScore
  annotating: ReactNode
  after: ((view: SheetViewChoice) => ReactNode) | undefined
  bestBefore: number | null
  onClose: () => void
}) {
  const { t } = useTranslation(['player', 'common'])
  const openShortcuts = useOpenShortcuts()
  const settings = useSettingsStoreApi()
  const laptop = useMediaQuery(LAPTOP)
  const { title, performance } = song
  const { practice } = player
  const { playing } = practice.state
  const { needs, shown } = useShownMusic(performance)
  const pickup = opensOnPickup(performance.bars, performance.meter)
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
  const [printing, setPrinting] = useState(false)
  const print = () => setPrinting(true)
  useShortcuts(t('shortcuts.group'), [{ label: t('print'), combo: PLAYER_KEYS.print, run: print }])
  const menu = useSongMenu(song, player.tempo, actions, print)
  const paceChoices = usePaceChoices(player, view, {
    twoHands,
    swings: !beatIsDotted(performance.meter),
  })
  const [popped, setPopped] = useState<Popped | null>(null)
  const togglePlay = playing ? practice.stop : practice.play
  const playback: PlayerBarPlayback = {
    playing,
    resumes: true,
    startLabel:
      practice.backBar === null
        ? t('common:goToStart')
        : t('playerBar.backToBar', { bar: printedBarNumber([], practice.backBar, pickup) }),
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
  const found = [
    { id: 'play', label: t('shortcuts.playStop'), icon: Play, keys: 'Space', run: togglePlay },
    { id: 'loop', label: t('shortcuts.loop'), icon: Repeat, keys: 'R', run: player.toggleLoop },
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
      {shown === 'sheet' ? panels.sheet : panels.chart}
    </>
  )
  const panelBody = { versions: panels.versions, view: viewSettings, audio: panels.audio }
  const rhythm = view.mode === 'rhythm'
  const rhythmDone =
    rhythm && practice.state.outcome === 'finished' && practice.rhythm !== null
      ? practice.rhythm
      : null
  const rhythmPlayed = useMemo(
    () =>
      rhythmDone
        ? { title, tempo: player.tempo, chords: [], ...rhythmResult(performance, rhythmDone) }
        : null,
    [rhythmDone, title, player.tempo, performance],
  )
  const played = usePlayedRun(practice.state.passes, rhythmPlayed)
  const again = (then: () => void) => {
    played.dismiss()
    then()
    practice.play()
  }
  if (played.shown)
    return (
      <div className="flex min-h-screen-free flex-col px-4 lg:px-14">
        <RunSummary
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
    <Tabs.Root value="practice" data-player-screen="" className="flex min-h-0 flex-1 flex-col">
      <SongPlayerBar
        form={laptop ? 'laptop' : 'phone'}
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
      <TabPanel value="practice" className="flex min-h-0 flex-1">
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
            search={{ actions: found, onShortcuts: openShortcuts }}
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
                <PlayerScore song={song} player={player} marked={marked} after={after} />
              </div>
            </PlayerArea>
            {view.mode === 'listen' ? null : (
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
            )}
            <PlayerKeys player={player} view={view} performance={performance} />
            <PassDone player={player} hands={view.hands} pickup={pickup} bestBefore={bestBefore} />
            <CountInBeat count={practice.counting} />
            {printing ? (
              <PlayerPrint song={song} player={player} onDone={() => setPrinting(false)} />
            ) : null}
          </PlayerScreen>
        </div>
      </TabPanel>
    </Tabs.Root>
  )
}
