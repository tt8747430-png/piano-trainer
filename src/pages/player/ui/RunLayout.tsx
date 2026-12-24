import { Gauge, SlidersHorizontal, SlidersVertical, X } from 'lucide-react'
import { useMemo, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { PinnedKeyboard } from '@/features/playback'
import { LAPTOP, useMediaQuery } from '@/shared/lib'
import type { Performance } from '@/shared/lib/arrangement'
import { TEMPO_RANGE } from '@/shared/lib/schedule'
import { midi, type KeyRange, type Midi } from '@/shared/lib/music'
import {
  CountInBeat,
  Docked,
  FloatingPiece,
  FloatingPlayPiece,
  Group,
  InfoTip,
  type KeyMark,
  Labelled,
  nameMark,
  ProgressBar,
  RoundButton,
  Row,
  ScreenHeader,
  Choice,
  Sheet,
  SheetContent,
  Stepper,
  Toolbar,
} from '@/shared/ui'
import { Button } from '@/shared/ui/primitives/button'
import {
  usePlayerShortcuts,
  WaitLine,
  type PracticePlayer,
  type PracticeView,
  AllPractice,
  RhythmMeter,
  RunResults,
  RunStaff,
  TapPad,
} from '@/widgets/player'
import { PlayerPlayback, SettingsExtrasContext, type SettingsExtras } from '@/widgets/player-setup'
import { playedSteps, runChords, runPlace, soundingKeys, type RunPlace } from '../model/run-music'
import { rhythmResult } from '../model/rhythm-result'
import { usePlayedRun } from '../model/use-played-run'
import { SongHead } from './SongHead'

const PHONE_KEYS: KeyRange = { from: midi(53), to: midi(79) }
const LAPTOP_KEYS: KeyRange = { from: midi(36), to: midi(96) }
const PHONE_KEYS_PX = 112
const LAPTOP_KEYS_PX = 170
const TEMPO_STEP = 4
const SHOWN = 8

export function RunLayout({
  title,
  onClose,
  view,
  player,
  performance,
  keys,
  setup,
  settings,
  music,
  place: placed,
  next,
  tempoInfo,
}: {
  title: string
  onClose: () => void
  view: PracticeView
  player: PracticePlayer
  performance: Performance
  keys: number
  setup: ReactNode
  settings: ReactNode
  music?: ReactNode
  place?: RunPlace | null
  next?: ReactNode
  tempoInfo?: { readonly name: string; readonly text: string }
}) {
  const { t } = useTranslation(['player', 'music', 'common'])
  const laptop = useMediaQuery(LAPTOP)
  const { practice } = player
  const playing = practice.state.playing
  usePlayerShortcuts(player, view, onClose)
  const [setupOpen, setSetupOpen] = useState(true)
  const chords = useMemo(() => runChords(performance), [performance])
  const current = performance.beatGroups[practice.state.beatGroup]?.chord ?? 0
  const place = placed === undefined ? runPlace(current, chords.length, keys) : placed
  const where =
    place === null
      ? ''
      : place.unit === 'key'
        ? t('player:run.key', { at: place.at, of: place.of })
        : t('player:run.chord', { at: place.at, of: place.of })
  const first = Math.floor(current / SHOWN) * SHOWN
  const shownNotes = chords.slice(first, first + SHOWN).map((each) => each.notes)
  const chord = chords[current]
  const sounding = useMemo(
    () =>
      music === undefined
        ? { keys: chord?.keys.map((key) => key.midi) ?? [], marked: chord?.keys ?? [] }
        : soundingKeys(performance, practice.state.beatGroup),
    [music, chord, performance, practice.state.beatGroup],
  )
  const marks = useMemo(
    () => new Map<Midi, KeyMark>(sounding.marked.map((key) => [key.midi, nameMark(key)])),
    [sounding],
  )
  const extras: SettingsExtras = {
    head: <SongHead title={title} detail={t('music:bpm', { tempo: player.tempo })} acts={[]} />,
    pages: [
      {
        id: 'playback',
        label: t('player:settingsPage.playback'),
        icon: SlidersHorizontal,
        content: <PlayerPlayback />,
      },
    ],
    acts: [],
  }
  const finished = player.feedback?.kind === 'finished' ? player.feedback : null
  const rhythm = view.mode === 'rhythm'
  const rhythmDone =
    rhythm && practice.state.outcome === 'finished' && practice.rhythm !== null
      ? practice.rhythm
      : null
  const played = useMemo(() => {
    if (rhythmDone)
      return { title, tempo: player.tempo, chords: [], ...rhythmResult(performance, rhythmDone) }
    if (finished === null) return null
    const steps = playedSteps(finished.bars, finished.slips, finished.pauses)
    return {
      title,
      tempo: player.tempo,
      steps,
      chords:
        music === undefined && chords.length === steps.length
          ? chords.map((each) => each.notes)
          : [],
      accuracy: finished.score,
    }
  }, [rhythmDone, finished, title, player.tempo, performance, music, chords])
  const { shown: result, dismiss } = usePlayedRun(practice.state.passes, played)
  const waits = view.mode === 'wait'
  const start = () => {
    setSetupOpen(false)
    practice.play()
  }
  const again = (then: () => void) => {
    dismiss()
    then()
    practice.play()
  }
  if (result)
    return (
      <div className="flex min-h-screen-free flex-col px-4 lg:px-14">
        <RunResults
          run={result.run}
          best={result.best}
          attempt={result.attempt}
          onMistakes={(bars) => again(() => player.setLoop(bars))}
          onRetry={(tempo) => again(() => player.setTempo(tempo))}
          done={onClose}
          profile={<AllPractice />}
        />
      </div>
    )
  return (
    <div className="flex min-h-screen-free flex-col">
      <ScreenHeader
        title={title}
        back={<RoundButton label={t('common:close')} icon={X} onClick={onClose} />}
        settings={
          <div className="flex items-center gap-2">
            {view.mode === 'listen' ? null : (
              <span className="flex h-8 items-center rounded-pill bg-muted px-3 text-footnote font-semibold whitespace-nowrap">
                {t(`player:modes.${view.mode}.name`)}
              </span>
            )}
            <div className="flex items-center rounded-pill glass">
              <SettingsExtrasContext value={extras}>{settings}</SettingsExtrasContext>
            </div>
          </div>
        }
      />
      <div className="flex flex-1 flex-col gap-4 pt-1 lg:-mb-8 lg:items-center lg:justify-center lg:pt-2">
        <div className="flex w-full flex-col gap-4 lg:max-w-[73.5625rem] lg:gap-2">
          {music ??
            (laptop ? (
              <div className="[zoom:1.35]">
                <RunStaff chords={shownNotes} cell={104} end />
              </div>
            ) : (
              <>
                <RunStaff chords={shownNotes.slice(0, 4)} cell={76} end={false} />
                {shownNotes.length > 4 ? (
                  <RunStaff chords={shownNotes.slice(4)} cell={76} end />
                ) : null}
              </>
            ))}
          {waits ? <WaitLine feedback={player.feedback} /> : null}
          {rhythm ? <RhythmMeter run={practice.rhythm} /> : null}
          {place === null ? null : (
            <div className="flex items-center gap-3">
              <ProgressBar
                done={place.at}
                total={place.of}
                label={where}
                said={where}
                className="h-2 min-h-2"
              />
              <span
                aria-hidden
                className="shrink-0 text-sm/[normal] text-muted-foreground tabular-nums"
              >
                {where}
              </span>
              {next}
            </div>
          )}
        </div>
      </div>
      {rhythm ? (
        <Docked bleed className="lg:shadow-[0_-1px_0_var(--color-hairline)]">
          <TapPad
            height={laptop ? LAPTOP_KEYS_PX : PHONE_KEYS_PX}
            verdict={practice.rhythm?.last?.verdict ?? null}
            keysHint={laptop}
            onTap={(pageTime) => (playing ? practice.tap(pageTime, null) : practice.play())}
          />
        </Docked>
      ) : (
        <PinnedKeyboard
          shown={{ keys: sounding.keys, marks }}
          range={laptop ? LAPTOP_KEYS : PHONE_KEYS}
          sized={laptop ? LAPTOP_KEYS_PX : PHONE_KEYS_PX}
          screen="playing"
          className="lg:shadow-[0_-1px_0_var(--color-hairline)]"
        />
      )}
      <Toolbar
        label={t('player:run.transport')}
        className="pointer-events-none fixed inset-x-3 bottom-[calc(var(--nav-bar)+var(--docked,0px)+0.75rem)] z-20 flex items-center justify-center gap-3 *:pointer-events-auto print:hidden lg:right-0 lg:left-sidebar lg:bottom-[calc(var(--nav-bar)+var(--docked,0px)+1rem)] lg:group-data-[sidebar=collapsed]/main:left-sidebar-collapsed lg:group-data-[sidebar=focus]/main:left-0"
      >
        <FloatingPiece
          label={t('player:setup')}
          caption={t('player:setup')}
          onClick={() => setSetupOpen(true)}
        >
          <SlidersVertical aria-hidden />
        </FloatingPiece>
        <FloatingPlayPiece
          label={t('player:run.play')}
          playing={playing}
          onClick={() => {
            setSetupOpen(false)
            if (playing) practice.stop()
            else practice.play()
          }}
        />
        <FloatingPiece
          label={t('player:run.tempo')}
          caption={t('music:bpm', { tempo: player.tempo })}
          onClick={() => setSetupOpen(true)}
        >
          <Gauge aria-hidden />
        </FloatingPiece>
      </Toolbar>
      <CountInBeat count={practice.counting} />
      <Sheet hung="header" open={setupOpen} onOpenChange={setSetupOpen}>
        <SheetContent title={t('player:setup')} rising dismiss="close">
          <div className="flex flex-col gap-6">
            <Labelled label={t('player:pace.title')}>
              <Choice
                label={t('player:pace.title')}
                value={view.mode}
                options={[
                  { value: 'listen', label: t('player:practiceSheet.play') },
                  { value: 'wait', label: t('player:modes.wait.name') },
                  { value: 'rhythm', label: t('player:modes.rhythm.name') },
                ]}
                onChange={(mode) =>
                  mode === 'listen' ? player.listenAt(player.tempo) : player.setMode(mode)
                }
              />
            </Labelled>
            {setup}
            <Group surface="fill">
              <Row
                as="static"
                title={
                  tempoInfo ? (
                    <span className="inline-flex items-center gap-1">
                      {t('player:run.tempo')}
                      <InfoTip name={tempoInfo.name}>{tempoInfo.text}</InfoTip>
                    </span>
                  ) : (
                    t('player:run.tempo')
                  )
                }
                control={
                  <Stepper
                    label={t('player:run.tempo')}
                    value={player.tempo}
                    min={TEMPO_RANGE.min}
                    max={TEMPO_RANGE.max}
                    step={TEMPO_STEP}
                    typed
                    format={(tempo) => t('music:bpm', { tempo })}
                    onChange={player.setTempo}
                    decrease={t('player:run.slower')}
                    increase={t('player:run.faster')}
                  />
                }
              />
            </Group>
            {laptop ? null : (
              <Button size="lg" className="-mt-2 h-13 w-full text-lg" onClick={start}>
                {t('player:run.start')}
              </Button>
            )}
          </div>
        </SheetContent>
      </Sheet>
    </div>
  )
}
