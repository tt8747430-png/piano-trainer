import { useLocation } from '@tanstack/react-router'
import { SlidersHorizontal, X } from 'lucide-react'
import { useEffect, useEffectEvent, useMemo, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { PinnedKeyboard, useLaptopKeysPx } from '@/features/playback'
import { cn, LANDSCAPE_PHONE, LAPTOP, useMediaQuery, WIDE } from '@/shared/lib'
import type { Performance } from '@/shared/lib/arrangement'
import { TEMPO_RANGE } from '@/shared/lib/schedule'
import { midi, type KeyRange, type Midi } from '@/shared/lib/music'
import {
  CountInBeat,
  Docked,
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
  TapPad,
} from '@/widgets/player'
import { PlayerPlayback, SettingsExtrasContext, type SettingsExtras } from '@/widgets/player-setup'
import { playedSteps, runChords, runPlace, soundingKeys, type RunPlace } from '../model/run-music'
import { rhythmResult } from '../model/rhythm-result'
import { usePlayedRun } from '../model/use-played-run'
import { SongHead } from './SongHead'
import { RunChords } from './RunChords'
import { RunTransport } from './RunTransport'

const PHONE_KEYS: KeyRange = { from: midi(53), to: midi(79) }
const LAPTOP_KEYS: KeyRange = { from: midi(36), to: midi(96) }
const PHONE_KEYS_PX = 112
const SIDE_PAD_PX = 72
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
  const laptopKeysPx = useLaptopKeysPx()
  const wide = useMediaQuery(WIDE)
  const onSide = useMediaQuery(LANDSCAPE_PHONE)
  const { practice } = player
  const playing = practice.state.playing
  usePlayerShortcuts(player, view, onClose)
  const asked = useLocation({ select: (location) => location.state.starts === true })
  const [starts] = useState(asked && navigator.userActivation?.hasBeenActive !== false)
  const [setupOpen, setSetupOpen] = useState(wide || (!laptop && !starts))
  const startNow = useEffectEvent(() => practice.play())
  useEffect(() => {
    if (starts) startNow()
  }, [starts])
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
    if (!wide) setSetupOpen(false)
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
    <div className={cn('flex flex-col', music ? 'h-screen-free' : 'min-h-screen-free')}>
      <ScreenHeader
        title={title}
        back={<RoundButton label={t('common:close')} icon={X} onClick={onClose} />}
        settings={
          <div className="flex items-center gap-2">
            {view.mode === 'listen' ? null : (
              <span className="flex h-8 items-center rounded-pill bg-muted px-3 text-footnote font-semibold whitespace-nowrap narrow-phone:sr-only">
                {t(`player:modes.${view.mode}.name`)}
              </span>
            )}
            <div className="flex items-center rounded-pill glass">
              <SettingsExtrasContext value={extras}>{settings}</SettingsExtrasContext>
            </div>
          </div>
        }
      />
      <div className="mx-auto flex w-full max-w-[73.5625rem] shrink-0 flex-col gap-2 pt-1 pb-2">
        <div className="flex min-h-9 items-center gap-4">
          {waits ? <WaitLine feedback={player.feedback} className="min-w-0 flex-1" /> : null}
          <div className="ms-auto flex shrink-0 items-center gap-3">
            {place === null ? null : (
              <span aria-hidden className="text-sm/[normal] text-muted-foreground tabular-nums">
                {where}
              </span>
            )}
            {next}
          </div>
        </div>
        {place === null ? null : (
          <div className="flex">
            <ProgressBar
              done={place.at}
              total={place.of}
              label={where}
              said={where}
              className="h-1 min-h-1"
            />
          </div>
        )}
        {rhythm ? <RhythmMeter run={practice.rhythm} /> : null}
      </div>
      {music ? (
        <div className="mx-auto -mb-(--foot-pad) min-h-0 w-full max-w-[73.5625rem] flex-1 [--float-room:calc(var(--over-docked,0px)+1.25rem)] landscape-phone:[--float-room:0px]">
          {music}
        </div>
      ) : (
        <div className="mx-auto flex w-full max-w-[73.5625rem] flex-1 flex-col justify-center pb-(--over-docked,0px)">
          <RunChords chords={shownNotes} />
        </div>
      )}
      {rhythm ? (
        <Docked bleed className="lg:shadow-[0_-1px_0_var(--color-hairline)]">
          <TapPad
            height={laptopKeysPx ?? (onSide ? SIDE_PAD_PX : PHONE_KEYS_PX)}
            verdict={practice.rhythm?.last?.verdict ?? null}
            keysHint={laptop}
            onTap={(pageTime) => (playing ? practice.tap(pageTime, null) : practice.play())}
          />
        </Docked>
      ) : (
        <PinnedKeyboard
          shown={{ keys: sounding.keys, marks }}
          range={laptop ? LAPTOP_KEYS : PHONE_KEYS}
          sized={laptopKeysPx ?? PHONE_KEYS_PX}
          screen="playing"
          className="lg:shadow-[0_-1px_0_var(--color-hairline)]"
        />
      )}
      <RunTransport
        playing={playing}
        tempo={player.tempo}
        onPlay={() => {
          if (!wide) setSetupOpen(false)
          if (playing) practice.stop()
          else practice.play()
        }}
        setupOpen={setupOpen}
        onSetupOpen={setSetupOpen}
      />
      <CountInBeat count={practice.counting} />
      <Sheet beside open={setupOpen} onOpenChange={setSetupOpen}>
        <SheetContent title={t('player:setup')} dismiss="close">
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
