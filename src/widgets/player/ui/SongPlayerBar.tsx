import {
  KeyPicker,
  PlayerBar,
  PlayerBarButton,
  PlayerModeTabs,
  PlayerTransport,
} from '@piano/ui/music'
import { Cable, ChevronDown, Minus, Plus, Volume2 } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { FINAL_GAP, selectPlayback, useSettings, useSettingsStoreApi } from '@/entities/settings'
import {
  ALL_NOTES_OFF_KEYS,
  useAllNotesOff,
  MidiSettingsRows,
  PianoKeysSettings,
  type PianoKeysShown,
  MicrophoneRow,
  type MicrophoneInput,
} from '@/features/playback'
import { setPlayback } from '@/features/preferences'
import { ESPRESSIVO_LEVELS, RUBATO_LEVELS } from '@/shared/lib/schedule'
import { transposition, TRANSPOSITION_RANGE, type Key, type SpelledNote } from '@piano/music'
import { cn, formatDecimal, useKeyName, useLocale } from '@piano/ui/lib'
import { comboKeys, keysSaid, useShortcutsPlatform } from '@piano/ui/lib'
import {
  ActionMenu,
  Picker,
  Group,
  KeysIcon,
  type MenuItem,
  Row,
  Stepper,
  useRowSurface,
  Sheet,
  SheetContent,
  SheetTrigger,
} from '@piano/ui'
import { RecordRow, type PlayerBarRecord } from './RecordRow'
import { playWord, type PlayerBarChoice, type PlayerBarPlayback } from '../model/player-bar'
import { ChoiceRow } from './ChoiceRow'

const SPEED = { min: 0.2, max: 2, step: 0.1 } as const

export type Popped = 'options' | 'transpose' | 'midi' | 'keys'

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
    const name = by < 0 ? decrease : increase
    const Icon = by < 0 ? Minus : Plus
    return (
      <button
        type="button"
        aria-label={name}
        title={name}
        disabled={by < 0 ? value <= min : value >= max}
        onClick={() => onChange(value + by * step)}
        className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-control text-foreground transition-colors duration-quick hover:duration-0 ease-out hover:bg-muted disabled:cursor-default disabled:opacity-50 disabled:hover:bg-transparent"
      >
        <Icon aria-hidden className="size-5" strokeWidth={2} />
      </button>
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

export function SpeedRow({ playback, label }: { playback: PlayerBarPlayback; label?: string }) {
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

export function FeelRows() {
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

export function BalanceRow() {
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

export function CountInRow() {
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

export function RepeatsRow() {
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

export function RepeatsAfterJumpRow() {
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

export function FinalGapRow() {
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

export function LowCpuRow() {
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

export function NotesOffRow({ onRun }: { onRun: () => void }) {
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
            <KeyPicker
              bare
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
        <button
          type="button"
          onClick={() => onBy(0)}
          className={cn(
            'w-full cursor-pointer text-left text-link',
            phone ? 'min-h-12 px-4 text-base' : 'min-h-11 px-3 text-subhead',
          )}
        >
          {t('playerBar.backTo', { key: keyName(home) })}
        </button>
      )}
    </>
  )
}

export function SongPlayerBar({
  title,
  version,
  acts,
  playback,
  practice = [],
  transpose,
  mode,
  onPractice,
  onEdit,
  waiting,
  keysShown,
  onKeysShown,
  end,
  record,
  microphone,
  popped,
  onPopped,
}: {
  title: string
  version?: string | undefined
  acts: readonly MenuItem[]
  playback: PlayerBarPlayback
  practice?: readonly PlayerBarChoice[]
  transpose?: PlayerBarTranspose | undefined
  mode: 'practice' | 'edit'
  onPractice(): void
  onEdit?: (() => void) | undefined
  waiting?: string | undefined
  keysShown: PianoKeysShown
  onKeysShown: (shown: PianoKeysShown) => void
  end?: ReactNode
  record?: PlayerBarRecord | undefined
  microphone?: MicrophoneInput | undefined
  popped: Popped | null
  onPopped: (popped: Popped | null) => void
}) {
  const { t } = useTranslation(['player', 'common'])
  const keyName = useKeyName()
  const notesOff = useAllNotesOff(() => {
    if (playback.playing) playback.onPlay()
  })
  const pop = (which: Popped) => ({
    open: popped === which,
    onOpenChange: (open: boolean) => onPopped(open ? which : null),
  })
  return (
    <PlayerBar label={title} form="laptop">
      <ActionMenu
        label={t('playerBar.menu', { name: title })}
        button={
          <button
            type="button"
            className="flex min-h-12 max-w-80 min-w-30 shrink cursor-pointer items-center gap-2 rounded-control py-0.5 pr-2 pl-3 text-left text-inverse-foreground hover:bg-inverse-foreground/10 focus-visible:-outline-offset-3 data-popup-open:bg-inverse-foreground/14"
          >
            <span className="flex min-w-0 flex-col">
              <span className="line-clamp-2 font-sans text-lg/5 font-semibold">{title}</span>
              {version ? (
                <span className="text-footnote/4 whitespace-nowrap text-inverse-muted">
                  {version}
                </span>
              ) : null}
            </span>
            <ChevronDown
              aria-hidden
              className="size-4 shrink-0 text-inverse-muted"
              strokeWidth={2}
            />
          </button>
        }
        wide
        actions={acts}
      />
      <PlayerTransport
        playback={{ ...playback, playLabel: t(playWord(playback)) }}
        options={
          <Sheet laptop="popover" width="w-80" align="start" {...pop('options')}>
            <SheetTrigger
              render={
                <PlayerBarButton
                  icon={Volume2}
                  label={t('common:playbackOptions')}
                  on={popped === 'options'}
                  aria-haspopup="dialog"
                />
              }
            />
            <SheetContent title={t('common:playbackOptions')}>
              <Group surface="band" label={t('common:playbackOptions')}>
                <SpeedRow playback={playback} />
                {practice.map((choice) => (
                  <ChoiceRow key={choice.key} choice={choice} />
                ))}
                <FeelRows />
                <BalanceRow />
                <CountInRow />
                <RepeatsRow />
                <RepeatsAfterJumpRow />
                <FinalGapRow />
                <LowCpuRow />
                <NotesOffRow onRun={notesOff} />
              </Group>
            </SheetContent>
          </Sheet>
        }
        metronome={{
          on: playback.click,
          label: t('playerBar.metronome'),
          onToggle: () => playback.onClick(!playback.click),
        }}
      >
        {transpose ? (
          <Sheet laptop="popover" width="w-75" align="start" {...pop('transpose')}>
            <SheetTrigger
              render={
                <PlayerBarButton
                  label={t('playerBar.transpose')}
                  value={keyName(transpose.landing)}
                  aria-expanded={popped === 'transpose'}
                />
              }
            />
            <SheetContent title={t('playerBar.transpose')}>
              <Group surface="band" label={t('playerBar.transpose')}>
                <TransposeRows transpose={transpose} />
              </Group>
            </SheetContent>
          </Sheet>
        ) : null}
        <Sheet laptop="popover" width="w-80" align="start" {...pop('midi')}>
          <SheetTrigger
            render={
              <PlayerBarButton
                icon={Cable}
                label={t('common:midi.label')}
                on={popped === 'midi'}
                aria-haspopup="dialog"
              />
            }
          />
          <SheetContent title={t('common:midi.label')}>
            <MidiSettingsRows
              withoutKeyboard={
                microphone ? <MicrophoneRow microphone={microphone} surface="band" /> : null
              }
              surface="band"
              sound
              withKeyboard={
                record ? (
                  <RecordRow
                    record={{
                      on: record.on,
                      onToggle: () => {
                        onPopped(null)
                        record.onToggle()
                      },
                      onRecall: () => {
                        onPopped(null)
                        record.onRecall()
                      },
                    }}
                  />
                ) : null
              }
            />
          </SheetContent>
        </Sheet>
      </PlayerTransport>
      {onEdit || mode === 'edit' ? (
        <PlayerModeTabs mode={mode} onPractice={onPractice} onEdit={onEdit} waiting={waiting} />
      ) : null}
      <span className="flex-1" />
      {end}
      <Sheet laptop="popover" width="w-80" align="end" {...pop('keys')}>
        <SheetTrigger
          render={
            <PlayerBarButton
              icon={KeysIcon}
              label={t('common:pianoKeys')}
              on={popped === 'keys'}
              aria-haspopup="dialog"
            />
          }
        />
        <SheetContent title={t('common:pianoKeys')}>
          <PianoKeysSettings surface="band" shown={keysShown} onShown={onKeysShown} />
        </SheetContent>
      </Sheet>
    </PlayerBar>
  )
}
