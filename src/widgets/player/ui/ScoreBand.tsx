import { Cable, ChevronDown, Minus, Plus } from 'lucide-react'
import { type ComponentProps, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { FINAL_GAP, selectPlayback, useSettings, useSettingsStoreApi } from '@/entities/settings'
import {
  ALL_NOTES_OFF_KEYS,
  useAllNotesOff,
  MidiKeyboardRows,
  PianoKeysPopover,
  type PianoKeysShown,
  MicrophoneRow,
  type MicrophoneInput,
} from '@/features/playback'
import { setPlayback } from '@/features/preferences'
import { ESPRESSIVO_LEVELS, RUBATO_LEVELS } from '@/shared/lib/schedule'
import { formatDecimal, useKeyName, useLocale } from '@/shared/i18n'
import { transposition, TRANSPOSITION_RANGE, type Key, type SpelledNote } from '@/shared/lib/music'
import { cn } from '@/shared/lib'
import { comboKeys, keysSaid, useShortcutsPlatform } from '@/shared/lib/shortcuts'
import {
  ActionMenu,
  Band,
  BandButton,
  BandClose,
  BandModes,
  BandOptions,
  BandPill,
  BandTransport,
  Picker,
  Group,
  KeyPicker,
  KeysIcon,
  type MenuItem,
  PanelPopover,
  Row,
  Stepper,
  useRowSurface,
} from '@/shared/ui'
import { RecordRow, type BandRecord } from './RecordRow'
import { chosenOf, pickOf, playWord, type BandChoice, type BandPlayback } from '../model/band'

const UNDER_THE_BAND: ComponentProps<typeof PanelPopover>['collisionAvoidance'] = { side: 'none' }

const SPEED = { min: 0.2, max: 2, step: 0.1 } as const

export type Popped = 'options' | 'transpose' | 'midi' | 'keys'

const HUNG: Readonly<Record<Popped, number>> = { options: -38, transpose: 10, midi: 8, keys: 8 }

function ChoiceRow({ choice }: { choice: BandChoice }) {
  return (
    <Row
      as="static"
      title={choice.label}
      control={
        <Picker
          look="quiet"
          align="end"
          label={choice.label}
          value={chosenOf(choice)?.value ?? ''}
          options={choice.options}
          onChange={pickOf(choice)}
        />
      }
    />
  )
}

export interface BandTranspose {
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
  const phone = useRowSurface() === 'sheet'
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
        className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-pill text-foreground transition-colors duration-quick hover:duration-0 ease-out hover:bg-muted disabled:cursor-default disabled:opacity-50 disabled:hover:bg-transparent"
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

export function SpeedRow({ playback, label }: { playback: BandPlayback; label?: string }) {
  const { t } = useTranslation('player')
  const locale = useLocale()
  return (
    <SteppedRow
      label={label ?? t('band.speed')}
      value={Math.round(playback.speed * 10) / 10}
      min={SPEED.min}
      max={SPEED.max}
      step={SPEED.step}
      format={(speed) => `${formatDecimal(locale, speed)}×`}
      onChange={(next) =>
        playback.onSpeed(Math.min(SPEED.max, Math.max(SPEED.min, Math.round(next * 10) / 10)))
      }
      decrease={t('band.slower')}
      increase={t('band.faster')}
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
        title={t('band.espressivo.label')}
        setting="playback.espressivo"
        control={
          <Picker
            look="quiet"
            align="end"
            label={t('band.espressivo.label')}
            value={espressivo}
            options={ESPRESSIVO_LEVELS.map((level) => ({
              value: level,
              label: t(`band.espressivo.${level}`),
            }))}
            onChange={(next) => setPlayback(store, { espressivo: next })}
          />
        }
      />
      <Row
        as="static"
        title={t('band.rubato.label')}
        setting="playback.rubato"
        control={
          <Picker
            look="quiet"
            align="end"
            label={t('band.rubato.label')}
            value={rubato}
            options={RUBATO_LEVELS.map((level) => ({
              value: level,
              label: t(`band.rubato.${level}`),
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
      title={t('band.balance')}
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
      title={t('band.countIn')}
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
      title={t('band.repeats')}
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
      title={t('band.repeatsAfterJump')}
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
      label={t('band.finalGap')}
      value={gap}
      min={FINAL_GAP.min}
      max={FINAL_GAP.max}
      step={FINAL_GAP.step}
      format={(seconds) => t('band.seconds', { count: seconds })}
      onChange={(next) => setPlayback(store, { finalGap: next })}
      decrease={t('band.shorter')}
      increase={t('band.longer')}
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
      title={t('band.lowCpu')}
      checked={lean}
      onCheckedChange={(next) => setPlayback(store, { lowCpu: next })}
    />
  )
}

export function NotesOffRow({ onRun }: { onRun: () => void }) {
  const { t } = useTranslation('player')
  const phone = useRowSurface() === 'sheet'
  const mac = useShortcutsPlatform()
  return (
    <Row
      title={t('band.notesOff')}
      keys={phone ? undefined : keysSaid(comboKeys(ALL_NOTES_OFF_KEYS, mac), mac)}
      onClick={onRun}
    />
  )
}

export function TransposeRows({ transpose }: { transpose: BandTranspose }) {
  const { t } = useTranslation('player')
  const phone = useRowSurface() === 'sheet'
  const keyName = useKeyName()
  const { landing, home, onBy } = transpose
  const onCircle = !home.open && home.mode === undefined
  return (
    <>
      <SteppedRow
        label={t('band.semitones')}
        value={transpose.by}
        min={TRANSPOSITION_RANGE.min}
        max={TRANSPOSITION_RANGE.max}
        format={(by) => `${by > 0 ? '+' : by < 0 ? '−' : ''}${Math.abs(by)}`}
        onChange={(by) => onBy(by)}
        decrease={t('band.down')}
        increase={t('band.up')}
      />
      <Row
        as="static"
        title={t('band.key')}
        control={
          onCircle ? (
            <KeyPicker
              bare
              oneMode
              label={t('band.key')}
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
          {t('band.backTo', { key: keyName(home) })}
        </button>
      )}
    </>
  )
}

export function ScoreBand({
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
  playback: BandPlayback
  practice?: readonly BandChoice[]
  transpose?: BandTranspose | undefined
  mode: 'practice' | 'edit'
  onPractice(): void
  onEdit?: (() => void) | undefined
  waiting?: string | undefined
  keysShown: PianoKeysShown
  onKeysShown: (shown: PianoKeysShown) => void
  end?: ReactNode
  record?: BandRecord | undefined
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
    band: true,
    sideOffset: 13,
    alignOffset: HUNG[which],
    collisionAvoidance: UNDER_THE_BAND,
  })
  const { playing } = playback
  return (
    <Band label={title}>
      <BandClose />
      <ActionMenu
        label={t('band.menu', { name: title })}
        wide
        render={
          <button
            type="button"
            className="flex min-h-12 max-w-80 min-w-30 shrink cursor-pointer items-center gap-2 rounded-control py-0.5 pr-2 pl-3 text-left text-on-band hover:bg-on-band/10 focus-visible:-outline-offset-3 data-popup-open:bg-on-band/14"
          />
        }
        trigger={
          <>
            <span className="flex min-w-0 flex-col">
              <span className="line-clamp-2 font-sans text-lg/5 font-semibold">{title}</span>
              {version ? (
                <span className="text-footnote/4 whitespace-nowrap text-on-band-soft">
                  {version}
                </span>
              ) : null}
            </span>
            <ChevronDown
              aria-hidden
              className="size-4 shrink-0 text-on-band-soft"
              strokeWidth={2}
            />
          </>
        }
        actions={acts}
      />
      <BandTransport
        keys={playback.keys}
        playing={playing}
        resumes={playback.resumes}
        playLabel={t(playWord(playback))}
        onStart={playback.onStart}
        onPlay={playback.onPlay}
        options={
          <PanelPopover
            title={t('common:playbackOptions')}
            {...pop('options')}
            trigger={<BandOptions open={popped === 'options'} />}
            align="start"
            className="w-80"
          >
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
          </PanelPopover>
        }
        metronome={playback.click}
        metronomeLabel={t('band.metronome')}
        onMetronome={() => playback.onClick(!playback.click)}
        loop={playback.loop}
        loopLabel={playback.loopLabel}
        onLoop={playback.onLoop}
      >
        {transpose ? (
          <PanelPopover
            title={t('band.transpose')}
            {...pop('transpose')}
            trigger={
              <BandPill
                label={t('band.transpose')}
                value={keyName(transpose.landing)}
                aria-expanded={popped === 'transpose'}
              />
            }
            align="start"
            className="w-75"
          >
            <Group surface="band" label={t('band.transpose')}>
              <TransposeRows transpose={transpose} />
            </Group>
          </PanelPopover>
        ) : null}
        <PanelPopover
          title={t('common:midi.label')}
          {...pop('midi')}
          trigger={
            <BandButton
              label={t('common:midi.label')}
              open={popped === 'midi'}
              aria-haspopup="dialog"
            >
              <Cable aria-hidden className="size-5" strokeWidth={2} />
            </BandButton>
          }
          align="start"
          className="w-80"
        >
          <MidiKeyboardRows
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
        </PanelPopover>
      </BandTransport>
      {onEdit || mode === 'edit' ? (
        <BandModes mode={mode} onPractice={onPractice} onEdit={onEdit} waiting={waiting} />
      ) : null}
      <span className="flex-1" />
      {end}
      <PianoKeysPopover
        shown={keysShown}
        onShown={onKeysShown}
        {...pop('keys')}
        align="end"
        trigger={
          <BandButton label={t('common:pianoKeys')} open={popped === 'keys'} aria-haspopup="dialog">
            <KeysIcon aria-hidden className="size-5" />
          </BandButton>
        }
      />
    </Band>
  )
}
