import { MusicPicker } from '@piano/ui/music'
import { Minus, Plus, Volume2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import {
  FINAL_GAP,
  selectPlayback,
  selectSound,
  useSettings,
  useSettingsStoreApi,
} from '@/entities/settings'
import { ALL_NOTES_OFF_KEYS, useAllNotesOff } from '@/features/playback'
import { setPlayback } from '@/features/preferences'
import { ESPRESSIVO_LEVELS, RUBATO_LEVELS } from '@/shared/lib/schedule'
import { transposition, TRANSPOSITION_RANGE, type Key, type SpelledNote } from '@piano/music'
import {
  cn,
  comboKeys,
  formatDecimal,
  keysSaid,
  useKeyName,
  useLocale,
  useShortcutsPlatform,
} from '@piano/ui/lib'
import { Button, Choice, Group, Picker, Row, Stepper, useRowSurface } from '@piano/ui'
import { chosenOf, pickOf, type PlayerBarChoice, type PlayerBarPlayback } from '../model/player-bar'
import { ChoiceRow } from './ChoiceRow'

const SPEED = { min: 0.2, max: 2, step: 0.1 } as const

export interface PlayerBarTranspose {
  readonly by: number
  readonly landing: Key
  readonly home: Key
  onBy(by: number, chosen?: SpelledNote): void
}

function SteppedRow({
  label,
  value,
  min,
  max,
  step = 1,
  format,
  onChange,
  decrease,
  increase,
}: {
  label: string
  value: number
  min: number
  max: number
  step?: number
  format(value: number): string
  onChange(value: number): void
  decrease: string
  increase: string
}) {
  const phone = useRowSurface() === 'card'
  if (phone)
    return (
      <Row
        as="static"
        title={label}
        control={
          <Stepper
            label={label}
            value={value}
            min={min}
            max={max}
            step={step}
            format={format}
            onChange={onChange}
            decrease={decrease}
            increase={increase}
          />
        }
      />
    )
  const stepButton = (by: -1 | 1) => {
    return (
      <Button
        label={by < 0 ? decrease : increase}
        icon={by < 0 ? Minus : Plus}
        disabled={by < 0 ? value <= min : value >= max}
        onClick={() => onChange(value + by * step)}
      />
    )
  }
  return (
    <Row
      as="static"
      title={label}
      control={
        <span className="flex shrink-0 items-center gap-1">
          {stepButton(-1)}
          <span className="min-w-11 text-center tabular-nums">{format(value)}</span>
          {stepButton(1)}
        </span>
      }
    />
  )
}

function SpeedRow({ playback, label }: { playback: PlayerBarPlayback; label?: string }) {
  const { t } = useTranslation('player')
  const locale = useLocale()
  return (
    <SteppedRow
      label={label ?? t('playerBar.speed')}
      value={Math.round(playback.speed * 10) / 10}
      min={SPEED.min}
      max={SPEED.max}
      step={SPEED.step}
      format={(speed) => `${formatDecimal(locale, speed)}×`}
      onChange={(next) =>
        playback.onSpeed(Math.min(SPEED.max, Math.max(SPEED.min, Math.round(next * 10) / 10)))
      }
      decrease={t('playerBar.slower')}
      increase={t('playerBar.faster')}
    />
  )
}

function FeelRows() {
  const { t } = useTranslation('player')
  const store = useSettingsStoreApi()
  const espressivo = useSettings((state) => selectPlayback(state).espressivo)
  const rubato = useSettings((state) => selectPlayback(state).rubato)
  return (
    <>
      <Row
        as="static"
        title={t('playerBar.espressivo.label')}
        setting="playback.espressivo"
        control={
          <Picker
            look="quiet"
            align="end"
            label={t('playerBar.espressivo.label')}
            value={espressivo}
            options={ESPRESSIVO_LEVELS.map((level) => ({
              value: level,
              label: t(`playerBar.espressivo.${level}`),
            }))}
            onChange={(next) => setPlayback(store, { espressivo: next })}
          />
        }
      />
      <Row
        as="static"
        title={t('playerBar.rubato.label')}
        setting="playback.rubato"
        control={
          <Picker
            look="quiet"
            align="end"
            label={t('playerBar.rubato.label')}
            value={rubato}
            options={RUBATO_LEVELS.map((level) => ({
              value: level,
              label: t(`playerBar.rubato.${level}`),
            }))}
            onChange={(next) => setPlayback(store, { rubato: next })}
          />
        }
      />
    </>
  )
}

function BalanceRow() {
  const { t } = useTranslation('player')
  const store = useSettingsStoreApi()
  const balance = useSettings((state) => selectPlayback(state).balance)
  return (
    <Row
      as="switch"
      setting="playback.balance"
      title={t('playerBar.balance')}
      checked={balance}
      onCheckedChange={(next) => setPlayback(store, { balance: next })}
    />
  )
}

function CountInRow() {
  const { t } = useTranslation('player')
  const store = useSettingsStoreApi()
  const countdown = useSettings((state) => selectPlayback(state).countdown)
  return (
    <Row
      as="switch"
      setting="playback.countdown"
      title={t('playerBar.countIn')}
      checked={countdown !== 'none'}
      onCheckedChange={(next) => setPlayback(store, { countdown: next ? 'audible' : 'none' })}
    />
  )
}

function RepeatsRow() {
  const { t } = useTranslation('player')
  const store = useSettingsStoreApi()
  const repeats = useSettings((state) => selectPlayback(state).repeats)
  return (
    <Row
      as="switch"
      setting="playback.repeats"
      title={t('playerBar.repeats')}
      checked={repeats}
      onCheckedChange={(next) => setPlayback(store, { repeats: next })}
    />
  )
}

function RepeatsAfterJumpRow() {
  const { t } = useTranslation('player')
  const store = useSettingsStoreApi()
  const again = useSettings((state) => selectPlayback(state).repeatsAfterJump)
  return (
    <Row
      as="switch"
      setting="playback.repeatsAfterJump"
      title={t('playerBar.repeatsAfterJump')}
      checked={again}
      onCheckedChange={(next) => setPlayback(store, { repeatsAfterJump: next })}
    />
  )
}

function FinalGapRow() {
  const { t } = useTranslation('player')
  const store = useSettingsStoreApi()
  const gap = useSettings((state) => selectPlayback(state).finalGap)
  return (
    <SteppedRow
      label={t('playerBar.finalGap')}
      value={gap}
      min={FINAL_GAP.min}
      max={FINAL_GAP.max}
      step={FINAL_GAP.step}
      format={(seconds) => t('playerBar.seconds', { count: seconds })}
      onChange={(next) => setPlayback(store, { finalGap: next })}
      decrease={t('playerBar.shorter')}
      increase={t('playerBar.longer')}
    />
  )
}

function LowCpuRow() {
  const { t } = useTranslation('player')
  const store = useSettingsStoreApi()
  const lean = useSettings((state) => selectPlayback(state).lowCpu)
  return (
    <Row
      as="switch"
      setting="playback.lowCpu"
      title={t('playerBar.lowCpu')}
      checked={lean}
      onCheckedChange={(next) => setPlayback(store, { lowCpu: next })}
    />
  )
}

function NotesOffRow({ onRun }: { onRun: () => void }) {
  const { t } = useTranslation('player')
  const phone = useRowSurface() === 'card'
  const mac = useShortcutsPlatform()
  return (
    <Row
      title={t('playerBar.notesOff')}
      keys={phone ? undefined : keysSaid(comboKeys(ALL_NOTES_OFF_KEYS, mac), mac)}
      onClick={onRun}
    />
  )
}

export function TransposeRows({ transpose }: { transpose: PlayerBarTranspose }) {
  const { t } = useTranslation('player')
  const phone = useRowSurface() === 'card'
  const keyName = useKeyName()
  const { landing, home, onBy } = transpose
  const onCircle = !home.open && home.mode === undefined
  return (
    <>
      <SteppedRow
        label={t('playerBar.semitones')}
        value={transpose.by}
        min={TRANSPOSITION_RANGE.min}
        max={TRANSPOSITION_RANGE.max}
        format={(by) => `${by > 0 ? '+' : by < 0 ? '−' : ''}${Math.abs(by)}`}
        onChange={(by) => onBy(by)}
        decrease={t('playerBar.down')}
        increase={t('playerBar.up')}
      />
      <Row
        as="static"
        title={t('playerBar.key')}
        control={
          onCircle ? (
            <MusicPicker
              picks="key"
              look="bare"
              oneMode
              label={t('playerBar.key')}
              value={landing}
              onChange={(key) => onBy(transposition(home.tonic, key.tonic), key.tonic)}
            />
          ) : (
            <span className={cn('text-muted-foreground', !phone && 'me-2')}>
              {keyName(landing)}
            </span>
          )
        }
      />
      {transpose.by === 0 ? null : (
        <Row
          tone="link"
          title={t('playerBar.backTo', { key: keyName(home) })}
          onClick={() => onBy(0)}
        />
      )}
    </>
  )
}

const SIDE_BY_SIDE = 3

function ChoiceField({ choice }: { choice: PlayerBarChoice }) {
  const phone = useRowSurface() === 'card'
  if (!phone || choice.options.length > SIDE_BY_SIDE) return <ChoiceRow choice={choice} />
  return (
    <Choice
      field="under"
      label={choice.label}
      info={choice.info}
      value={chosenOf(choice)?.value ?? null}
      options={choice.options}
      onChange={pickOf(choice)}
    />
  )
}

export function PlaybackSettings({
  playback,
  practice,
  surface,
  metronome,
  onAudio,
}: {
  playback: PlayerBarPlayback
  practice: readonly PlayerBarChoice[]
  surface: 'card' | 'band'
  metronome: boolean
  onAudio?: (() => void) | undefined
}) {
  const { t } = useTranslation(['player', 'common'])
  const { master } = useSettings(selectSound)
  const notesOff = useAllNotesOff(() => {
    if (playback.playing) playback.onPlay()
  })
  return (
    <>
      <Group surface={surface} label={t('common:playbackOptions')}>
        <SpeedRow playback={playback} />
        {practice.map((choice) => (
          <ChoiceField key={choice.key} choice={choice} />
        ))}
        {metronome ? (
          <Row
            as="switch"
            title={t('playerBar.metronome')}
            checked={playback.click}
            onCheckedChange={playback.onClick}
          />
        ) : null}
        <CountInRow />
        <FeelRows />
        <BalanceRow />
        <RepeatsRow />
        <RepeatsAfterJumpRow />
        <FinalGapRow />
        <LowCpuRow />
        <NotesOffRow onRun={notesOff} />
      </Group>
      {onAudio ? (
        <Group surface={surface} label={t('rail.audio')}>
          <Row
            opens
            icon={Volume2}
            title={t('rail.audio')}
            value={`${master}%`}
            onClick={onAudio}
          />
        </Group>
      ) : null}
    </>
  )
}
