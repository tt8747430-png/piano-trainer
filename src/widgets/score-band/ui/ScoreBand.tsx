import { Cable, ChevronDown, Minus, Plus, type LucideIcon } from 'lucide-react'
import { type ComponentProps, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { FINAL_GAP, selectPlayback, useSettings, useSettingsStoreApi } from '@/entities/settings'
import { useAllNotesOff } from '@/features/all-notes-off'
import { MidiKeyboardRows } from '@/features/connect-midi'
import { PianoKeysPopover, type PianoKeysShown } from '@/features/live-keyboard'
import { setPlayback } from '@/features/set-preference'
import { ESPRESSIVO_LEVELS, RUBATO_LEVELS } from '@/shared/lib/schedule'
import { TRANSPOSITION_RANGE } from '@/shared/lib/music'
import { cn } from '@/shared/lib'
import {
  ActionMenu,
  Band,
  BandButton,
  BandClose,
  BandModes,
  BandOptions,
  BandPill,
  BandTransport,
  Dropdown,
  GroupAction,
  GroupRow,
  GroupRows,
  GroupSwitch,
  KeysIcon,
  PanelPopover,
  Stepper,
  type MenuItem,
  type TransportKeys,
  useRowSurface,
} from '@/shared/ui'
import { RecordRow, type BandRecord } from './RecordRow'

const UNDER_THE_BAND: ComponentProps<typeof PanelPopover>['collisionAvoidance'] = { side: 'none' }

const SPEED = { min: 0.2, max: 2, step: 0.1 } as const

export type Metronome = 'countIn' | 'on' | 'off'
const NEXT: Readonly<Record<Metronome, Metronome>> = { countIn: 'on', on: 'off', off: 'countIn' }

export type Popped = 'options' | 'transpose' | 'midi' | 'keys'

const HUNG: Readonly<Record<Popped, number>> = { options: -38, transpose: 10, midi: 8, keys: 8 }

export interface BandPlayback {
  readonly playing: boolean
  onStart(): void
  onPlay(): void
  readonly speed: number
  onSpeed(speed: number): void
  readonly click: boolean
  onClick(on: boolean): void
  readonly loop: boolean
  readonly loopLabel: string
  onLoop(): void
  readonly keys?: TransportKeys
}

export interface BandOption {
  readonly value: string
  readonly label: string
  readonly chosen: boolean
  pick(): void
}

export interface BandChoice {
  readonly key: string
  readonly icon: LucideIcon
  readonly label: string
  readonly options: readonly BandOption[]
}

export const chosenOf = (choice: BandChoice) => choice.options.find((option) => option.chosen)

export const pickOf = (choice: BandChoice) => (value: string) =>
  choice.options.find((option) => option.value === value)?.pick()

function ChoiceRow({ choice }: { choice: BandChoice }) {
  return (
    <GroupRow label={choice.label}>
      <Dropdown
        quiet
        align="end"
        label={choice.label}
        value={chosenOf(choice)?.value ?? ''}
        options={choice.options}
        onChange={pickOf(choice)}
      />
    </GroupRow>
  )
}

export interface BandTranspose {
  readonly by: number
  readonly key: string
  readonly home: string
  onBy(by: number): void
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
      <GroupRow label={label} className="py-1.5 pe-1.5">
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
      </GroupRow>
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
        className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-pill text-foreground transition-colors duration-150 hover:duration-0 ease-out hover:bg-muted disabled:cursor-default disabled:opacity-50 disabled:hover:bg-transparent"
      >
        <Icon aria-hidden className="size-5" strokeWidth={2} />
      </button>
    )
  }
  return (
    <GroupRow label={label}>
      <span className="flex shrink-0 items-center gap-1">
        {stepButton(-1)}
        <span className="min-w-11 text-center tabular-nums">{format(value)}</span>
        {stepButton(1)}
      </span>
    </GroupRow>
  )
}

export function useMetronome(playback: BandPlayback) {
  const settings = useSettingsStoreApi()
  const { countdown } = useSettings(selectPlayback)
  const metronome: Metronome = playback.click ? 'on' : countdown === 'none' ? 'off' : 'countIn'
  const chooseMetronome = (next: Metronome) => {
    setPlayback(settings, { countdown: next === 'off' ? 'none' : 'audible' })
    playback.onClick(next === 'on')
  }
  return {
    metronome,
    setMetronome: chooseMetronome,
    cycleMetronome: () => chooseMetronome(NEXT[metronome]),
  }
}

export function SpeedRow({ playback, label }: { playback: BandPlayback; label?: string }) {
  const { t } = useTranslation('player')
  return (
    <SteppedRow
      label={label ?? t('band.speed')}
      value={Math.round(playback.speed * 10) / 10}
      min={SPEED.min}
      max={SPEED.max}
      step={SPEED.step}
      format={(speed) => `${speed.toFixed(1)}×`}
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
      <GroupRow label={t('band.espressivo.label')} setting="playback.espressivo">
        <Dropdown
          quiet
          align="end"
          label={t('band.espressivo.label')}
          value={espressivo}
          options={ESPRESSIVO_LEVELS.map((level) => ({
            value: level,
            label: t(`band.espressivo.${level}`),
          }))}
          onChange={(next) => setPlayback(store, { espressivo: next })}
        />
      </GroupRow>
      <GroupRow label={t('band.rubato.label')} setting="playback.rubato">
        <Dropdown
          quiet
          align="end"
          label={t('band.rubato.label')}
          value={rubato}
          options={RUBATO_LEVELS.map((level) => ({
            value: level,
            label: t(`band.rubato.${level}`),
          }))}
          onChange={(next) => setPlayback(store, { rubato: next })}
        />
      </GroupRow>
    </>
  )
}

export function BalanceRow() {
  const { t } = useTranslation('player')
  const store = useSettingsStoreApi()
  const balance = useSettings((state) => selectPlayback(state).balance)
  return (
    <GroupSwitch
      setting="playback.balance"
      label={t('band.balance')}
      checked={balance}
      onCheckedChange={(next) => setPlayback(store, { balance: next })}
    />
  )
}

export function RepeatsRow() {
  const { t } = useTranslation('player')
  const store = useSettingsStoreApi()
  const repeats = useSettings((state) => selectPlayback(state).repeats)
  return (
    <GroupSwitch
      setting="playback.repeats"
      label={t('band.repeats')}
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
    <GroupSwitch
      setting="playback.repeatsAfterJump"
      label={t('band.repeatsAfterJump')}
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
    <GroupSwitch
      setting="playback.lowCpu"
      label={t('band.lowCpu')}
      checked={lean}
      onCheckedChange={(next) => setPlayback(store, { lowCpu: next })}
    />
  )
}

export function NotesOffRow({ onRun }: { onRun: () => void }) {
  const { t } = useTranslation('player')
  const phone = useRowSurface() === 'sheet'
  return (
    <GroupAction
      label={t('band.notesOff')}
      tone="ink"
      keys={phone ? undefined : t('band.notesOffKeys')}
      onClick={onRun}
    />
  )
}

export function TransposeRows({ transpose }: { transpose: BandTranspose }) {
  const { t } = useTranslation('player')
  const phone = useRowSurface() === 'sheet'
  return (
    <>
      <SteppedRow
        label={t('band.semitones')}
        value={transpose.by}
        min={TRANSPOSITION_RANGE.min}
        max={TRANSPOSITION_RANGE.max}
        format={(by) => `${by > 0 ? '+' : by < 0 ? '−' : ''}${Math.abs(by)}`}
        onChange={transpose.onBy}
        decrease={t('band.down')}
        increase={t('band.up')}
      />
      <GroupRow label={t('band.key')} className={phone ? 'pe-4' : undefined}>
        <span className={cn('text-muted-foreground', !phone && 'me-2')}>{transpose.key}</span>
      </GroupRow>
      {transpose.by === 0 ? null : (
        <button
          type="button"
          onClick={() => transpose.onBy(0)}
          className={cn(
            'w-full cursor-pointer text-left text-link',
            phone ? 'min-h-12 px-4 text-base' : 'min-h-11 px-3 text-[0.9375rem]',
          )}
        >
          {t('band.backTo', { key: transpose.home })}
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
  popped: Popped | null
  onPopped: (popped: Popped | null) => void
}) {
  const { t } = useTranslation(['player', 'common'])
  const { metronome, cycleMetronome } = useMetronome(playback)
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
              <h1 className="line-clamp-2 font-sans text-[1.0625rem]/5 font-semibold">{title}</h1>
              {version ? (
                <span className="text-[0.8125rem]/4 whitespace-nowrap text-on-band-soft">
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
        playLabel={t(playing ? 'band.pause' : 'band.play')}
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
            <GroupRows surface="band" label={t('common:playbackOptions')}>
              <SpeedRow playback={playback} />
              {practice.map((choice) => (
                <ChoiceRow key={choice.key} choice={choice} />
              ))}
              <FeelRows />
              <BalanceRow />
              <RepeatsRow />
              <RepeatsAfterJumpRow />
              <FinalGapRow />
              <LowCpuRow />
              <NotesOffRow onRun={notesOff} />
            </GroupRows>
          </PanelPopover>
        }
        metronome={metronome !== 'off'}
        metronomeLabel={t(`band.metronome.${metronome}`)}
        onMetronome={cycleMetronome}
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
                value={transpose.key}
                aria-label={`${transpose.key}, ${t('band.transpose')}`}
                aria-expanded={popped === 'transpose'}
              />
            }
            align="start"
            className="w-75"
          >
            <GroupRows surface="band" label={t('band.transpose')}>
              <TransposeRows transpose={transpose} />
            </GroupRows>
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
      {onEdit ? (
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
