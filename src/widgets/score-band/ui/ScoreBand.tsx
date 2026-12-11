import { Cable, ChevronDown, Minus, Plus, type LucideIcon } from 'lucide-react'
import { type ComponentProps, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { selectPlayback, useSettings, useSettingsStoreApi } from '@/entities/settings'
import { MidiKeyboardRows } from '@/features/connect-midi'
import { PianoKeysPopover, type PianoKeysShown } from '@/features/live-keyboard'
import { setPlayback } from '@/features/set-preference'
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
  GroupRow,
  GroupRows,
  KeysIcon,
  PanelPopover,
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

function Step({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string
  disabled: boolean
  onClick(): void
  children: ReactNode
}) {
  const phone = useRowSurface() === 'sheet'
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        'grid shrink-0 cursor-pointer place-items-center rounded-pill text-foreground transition-colors duration-150 ease-out hover:bg-muted disabled:cursor-default disabled:opacity-50 disabled:hover:bg-transparent',
        phone ? 'size-11' : 'size-10',
      )}
    >
      {children}
    </button>
  )
}

function SteppedRow({
  label,
  value,
  less,
  more,
}: {
  label: string
  value: string
  less: ReactNode
  more: ReactNode
}) {
  const phone = useRowSurface() === 'sheet'
  return (
    <GroupRow label={label} className={phone ? 'py-0 pe-1.5' : undefined}>
      <span className="flex shrink-0 items-center gap-1">
        {less}
        <span className="min-w-11 text-center tabular-nums">{value}</span>
        {more}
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
  const speed = Math.round(playback.speed * 10) / 10
  const toSpeed = (next: number) =>
    playback.onSpeed(Math.min(SPEED.max, Math.max(SPEED.min, Math.round(next * 10) / 10)))
  return (
    <SteppedRow
      label={label ?? t('band.speed')}
      value={`${speed.toFixed(1)}×`}
      less={
        <Step
          label={t('band.slower')}
          disabled={speed <= SPEED.min}
          onClick={() => toSpeed(speed - SPEED.step)}
        >
          <Minus aria-hidden className="size-5" strokeWidth={2} />
        </Step>
      }
      more={
        <Step
          label={t('band.faster')}
          disabled={speed >= SPEED.max}
          onClick={() => toSpeed(speed + SPEED.step)}
        >
          <Plus aria-hidden className="size-5" strokeWidth={2} />
        </Step>
      }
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
        value={`${transpose.by > 0 ? '+' : transpose.by < 0 ? '−' : ''}${Math.abs(transpose.by)}`}
        less={
          <Step
            label={t('band.down')}
            disabled={transpose.by <= TRANSPOSITION_RANGE.min}
            onClick={() => transpose.onBy(transpose.by - 1)}
          >
            <Minus aria-hidden className="size-5" strokeWidth={2} />
          </Step>
        }
        more={
          <Step
            label={t('band.up')}
            disabled={transpose.by >= TRANSPOSITION_RANGE.max}
            onClick={() => transpose.onBy(transpose.by + 1)}
          >
            <Plus aria-hidden className="size-5" strokeWidth={2} />
          </Step>
        }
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
            className="flex min-h-12 max-w-80 min-w-30 shrink cursor-pointer items-center gap-2 rounded-control py-0.5 pr-2 pl-3 text-left text-on-band hover:bg-on-band/10 data-popup-open:bg-on-band/14"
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
