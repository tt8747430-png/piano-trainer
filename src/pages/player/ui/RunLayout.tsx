import {
  CountInBeat,
  type KeyMark,
  nameMark,
  type RunNext,
  RunSummary,
  type Tile,
  useSongRun,
} from '@piano/ui/music'
import { useLocation } from '@tanstack/react-router'
import { ChevronRight, SlidersHorizontal } from 'lucide-react'
import { useEffect, useEffectEvent, useMemo, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { MicrophoneRow, MidiSettings, Piano, WrittenMusic } from '@/features/playback'
import { cn, LAPTOP, LANDSCAPE_PHONE, useMediaQuery, useShortcuts, WIDE } from '@piano/ui/lib'
import type { Performance } from '@piano/music/arrangement'
import { TEMPO_RANGE } from '@/shared/lib/schedule'
import { opensOnPickup, type Midi } from '@piano/music'
import { Button, ScreenFooter, Group, Row, Choice, Stepper, ScreenHeader, Badge } from '@piano/ui'
import {
  PLAYER_KEYS,
  usePlayerShortcuts,
  ModePrompt,
  type PracticePlayer,
  type PracticeView,
  type Unaided,
  AllPractice,
  RhythmMeter,
  TapPad,
  NextLevel,
  type LevelOffer,
} from '@/widgets/player'
import { NextToday } from '@/widgets/practice-days'
import { PlayerPlayback, SettingsExtrasContext, type SettingsExtras } from '@/widgets/player-setup'
import { runChords, runPlace, type RunPlace } from '../model/run-music'
import { usePlayerPedals } from '../model/use-player-pedals'
import { usePlayedRun } from '../model/use-played-run'
import { RunHead } from './RunHead'
import { RunChords } from './RunChords'
import { useRunKeys } from '../model/use-run-keys'
import { RunStatus } from './RunStatus'
import { RunControls } from './RunControls'

const TEMPO_STEP = 4
const SHOWN = 8
const NO_KEYS: ReadonlySet<Midi> = new Set()

export function RunLayout({
  tile,
  title,
  heading = title,
  onClose,
  view,
  player,
  performance,
  keys,
  setup,
  settings,
  music,
  place: placed,
  scale,
  onNext,
  nextLevel,
  unaided,
  tapsBack = false,
  tempoInfo,
}: {
  tile: Tile
  title: string
  heading?: string
  onClose: () => void
  view: PracticeView
  player: PracticePlayer
  performance: Performance
  keys: number
  setup: ReactNode
  settings: ReactNode
  music?: ReactNode
  place?: RunPlace | null
  scale?: string
  onNext?: RunNext | undefined
  nextLevel?: LevelOffer | undefined
  unaided?: Unaided | undefined
  tapsBack?: boolean
  tempoInfo?: string
}) {
  const { t } = useTranslation(['player', 'music', 'common'])
  const laptop = useMediaQuery(LAPTOP)
  const { range, heightPx } = useRunKeys()
  const wide = useMediaQuery(WIDE)
  const onSide = useMediaQuery(LANDSCAPE_PHONE)
  const { practice } = player
  const playing = practice.state.playing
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
        ? place.name === undefined
          ? t('player:run.key', { at: place.at, of: place.of })
          : t('player:run.keyNamed', { name: place.name, at: place.at, of: place.of })
        : scale === undefined
          ? t('player:run.chord', { at: place.at, of: place.of })
          : t('player:run.keyNamed', { name: scale, at: place.at, of: place.of })
  const first = Math.floor(current / SHOWN) * SHOWN
  const allNotes = useMemo(() => chords.map((each) => each.notes), [chords])
  const shown = useMemo(() => chords.slice(first, first + SHOWN), [chords, first])
  const chord = chords[current]
  const byEar = unaided === 'hear' || unaided === 'ear'
  const hidesKeys = byEar
    ? practice.state.beatGroup > 0
    : unaided !== undefined && view.mode !== 'listen'
  const marks = useMemo(
    () =>
      music === undefined && view.mode === 'listen'
        ? new Map<Midi, KeyMark>((chord?.keys ?? []).map((key) => [key.midi, nameMark(key)]))
        : hidesKeys
          ? new Map<Midi, KeyMark>()
          : player.marks,
    [music, view.mode, chord, player.marks, hidesKeys],
  )
  const keysNow = useMemo(() => [...marks.keys()], [marks])
  const extras: SettingsExtras = {
    head: <RunHead tile={tile} title={title} detail={t('music:bpm', { tempo: player.tempo })} />,
    pages: [
      {
        id: 'playback',
        label: t('player:settingsPage.playback'),
        icon: SlidersHorizontal,
        content: <PlayerPlayback />,
      },
    ],
  }
  const rhythm = tapsBack || view.mode === 'rhythm'
  const ready = tapsBack
    ? t(unaided === 'ear' ? 'player:rhythm.tapHeard' : 'player:rhythm.tapBack')
    : undefined
  const { shown: result, dismiss } = usePlayedRun({
    title,
    view,
    player,
    performance,
    ...(music === undefined ? { chords: allNotes } : {}),
  })
  usePlayerShortcuts(player, view, onClose, result ? onClose : null)
  const goOn = onNext && {
    label: onNext.label,
    go: () => {
      dismiss()
      onNext.go()
    },
  }
  useShortcuts(
    t('player:shortcuts.group'),
    goOn ? [{ label: goOn.label, combo: PLAYER_KEYS.nextPiece, run: goOn.go }] : [],
  )
  const songRun = useSongRun()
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
  usePlayerPedals({
    performance,
    practice,
    play: result ? () => again(() => undefined) : start,
    loop: player.toggleLoop,
    playsOnly: result !== null || byEar,
  })
  if (result) {
    const summary = songRun({
      ...result,
      onRetry: (tempo) => again(() => player.setTempo(tempo)),
      tempoNow: player.tempo,
      onNext: goOn,
      done: onClose,
      ...(byEar
        ? {}
        : {
            onMistakes: (bars) => again(() => player.setLoop(bars)),
            bars: {
              pickup: opensOnPickup(performance.bars, performance.meter),
              onLoop: (bars) => again(() => player.setLoop(bars)),
            },
          }),
      foot: (
        <>
          <div className="my-4 w-full empty:hidden">
            <NextToday />
          </div>
          <AllPractice />
        </>
      ),
    })
    return (
      <div className="flex min-h-screen-free flex-col">
        <RunSummary {...summary}>
          {byEar ? (
            <section className="staff-card">
              <WrittenMusic
                size="subject"
                shows="notes"
                label={t('music:sheet.label')}
                music={performance}
                tempo={player.tempo}
              />
            </section>
          ) : null}
          {nextLevel ? (
            <NextLevel
              name={nextLevel.name}
              go={() => {
                dismiss()
                nextLevel.go()
              }}
            />
          ) : null}
          {summary.children}
        </RunSummary>
      </div>
    )
  }
  return (
    <div className={cn('flex flex-col', music ? 'h-screen-free' : 'min-h-screen-free')}>
      <ScreenHeader
        title={heading}
        back={{ close: true, onClick: onClose }}
        settings={
          <div className="flex items-center gap-2">
            {byEar || view.mode === 'listen' ? null : (
              <span className="flex narrow-phone:sr-only">
                <Badge size="medium">{t(`player:modes.${view.mode}.name`)}</Badge>
              </span>
            )}
            <SettingsExtrasContext value={extras}>{settings}</SettingsExtrasContext>
          </div>
        }
      />
      <RunStatus
        place={place === null ? null : { done: place.at - 1, of: place.of }}
        where={where}
        prompt={
          waits || (byEar && !rhythm) || player.feedback ? (
            <div className="min-w-0 flex-1 large-text:basis-auto">
              <ModePrompt feedback={player.feedback} unaided={unaided} className="justify-start" />
            </div>
          ) : rhythm && onSide ? (
            <RhythmMeter
              run={practice.rhythm}
              ready={ready}
              className="min-w-0 flex-1 landscape-phone:justify-start"
            />
          ) : null
        }
        next={
          onNext ? (
            <Button
              tone="link"
              className="-my-1 shrink-0 large-text:my-0 large-text:min-w-0 large-text:shrink large-text:text-end large-text:button-wraps"
              onClick={onNext.go}
            >
              {onNext.label}
              <ChevronRight data-icon="inline-end" aria-hidden />
            </Button>
          ) : null
        }
      >
        {rhythm && !onSide ? <RhythmMeter run={practice.rhythm} ready={ready} /> : null}
      </RunStatus>
      {music ? (
        <div className="relative mx-auto -mb-(--foot-pad) min-h-0 w-full max-w-[73.5625rem] flex-1 [--float-room:0px]">
          {music}
          <CountInBeat count={practice.counting} />
        </div>
      ) : (
        <div className="relative mx-auto flex w-full max-w-[73.5625rem] flex-1 flex-col justify-center">
          <RunChords chords={shown} current={current - first} />
          <CountInBeat count={practice.counting} />
        </div>
      )}
      {rhythm ? (
        <ScreenFooter bleed className="lg:line-t">
          <TapPad
            height={heightPx}
            verdict={practice.rhythm?.last?.verdict ?? null}
            keysHint={laptop}
            onTap={(pageTime) => (playing ? practice.tap(pageTime, null) : practice.play())}
          />
        </ScreenFooter>
      ) : (
        <Piano
          place="dock"
          keys={keysNow}
          marks={marks}
          sounding={unaided === 'hear' ? NO_KEYS : undefined}
          onKeyPress={player.tapKey}
          typing="keys"
          wrong={player.wrong}
          range={range}
          height={heightPx}
          className="lg:line-t"
        />
      )}
      <RunControls
        playing={playing}
        tempo={player.tempo}
        onStart={start}
        onStop={practice.stop}
        setupOpen={setupOpen}
        onSetupOpen={setSetupOpen}
      >
        {byEar ? null : (
          <Choice
            field
            label={t('player:playerBar.mode')}
            info={
              <dl className="flex flex-col gap-2">
                {(['listen', 'wait', 'follow', 'rhythm'] as const).map((mode) => (
                  <div key={mode}>
                    <dt className="font-semibold">{t(`player:playerBar.${mode}`)}</dt>
                    <dd>{t(`player:playerBar.does.${mode}`)}</dd>
                  </div>
                ))}
              </dl>
            }
            value={view.mode}
            options={[
              { value: 'listen', label: t('player:playerBar.listen') },
              { value: 'wait', label: t('player:playerBar.wait') },
              { value: 'follow', label: t('player:playerBar.follow') },
              { value: 'rhythm', label: t('player:modes.rhythm.name') },
            ]}
            onChange={(mode) =>
              mode === 'listen' ? player.listenAt(player.tempo) : player.setMode(mode)
            }
          />
        )}
        {setup}
        <Group>
          <Row
            as="static"
            title={t('player:run.tempo')}
            info={tempoInfo}
            control={
              <Stepper
                label={t('player:run.tempo')}
                value={player.tempo}
                min={TEMPO_RANGE.min}
                max={TEMPO_RANGE.max}
                step={TEMPO_STEP}
                format={(tempo) => t('music:bpm', { tempo })}
                onChange={player.setTempo}
                decrease={t('player:run.slower')}
                increase={t('player:run.faster')}
              />
            }
          />
        </Group>
        <MidiSettings withoutKeyboard={<MicrophoneRow microphone={player.microphone} />} />
      </RunControls>
    </div>
  )
}
