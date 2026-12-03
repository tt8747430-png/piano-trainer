import { Cable, ChevronDown, Minus, Plus } from 'lucide-react'
import { type ComponentProps, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { selectPlayback, useSettings, useSettingsStoreApi } from '@/entities/settings'
import { MidiKeyboardRows } from '@/features/connect-midi'
import { PianoKeysPopover, type PianoKeysShown } from '@/features/live-keyboard'
import { setPlayback } from '@/features/set-preference'
import { TRANSPOSITION_RANGE } from '@/shared/lib/music'
import {
  ActionMenu,
  Band,
  BandButton,
  BandClose,
  BandModes,
  BandOptions,
  BandPill,
  BandTransport,
  GroupRow,
  GroupRows,
  KeysIcon,
  PanelPopover,
  type MenuItem,
} from '@/shared/ui'

/** A band's popover never leaves the band's foot: on a short screen it scrolls in the room below. */
const UNDER_THE_BAND: ComponentProps<typeof PanelPopover>['collisionAvoidance'] = { side: 'none' }

/** Playback speed as Flat's (FLAT_PLAYER_AND_PIANO §1.4): 0.2× to 2.0×, by 0.1. */
const SPEED = { min: 0.2, max: 2, step: 0.1 } as const

/** The metronome's three modes, cycled by its button as Flat's (§1.2): Count-in, On, Off. */
export type Metronome = 'countIn' | 'on' | 'off'
const NEXT: Readonly<Record<Metronome, Metronome>> = { countIn: 'on', on: 'off', off: 'countIn' }

export type Popped = 'options' | 'transpose' | 'midi' | 'keys'

/**
 * Where each popover hangs from its button's edge, as PlayerDesk's POPX places them: Playback options
 * from Play (294, its ▾ at 332), Transpose 470 and MIDI keyboard 576 (their buttons at 460 and 568),
 * Piano keys 24 from the screen's right (its button 16).
 */
const HUNG: Readonly<Record<Popped, number>> = { options: -38, transpose: 10, midi: 8, keys: 8 }

/** What the band's transport plays: the Player's practice, or the editor's draft. */
export interface BandPlayback {
  readonly playing: boolean
  onStart(): void
  onPlay(): void
  /** The speed, 1 the score's own tempo (Flat's 1.0×). */
  readonly speed: number
  onSpeed(speed: number): void
  /** The click on every beat: the metronome On. */
  readonly click: boolean
  onClick(on: boolean): void
  /** Whether bars are looped: the Player's chosen bars, the editor's selection. */
  readonly loop: boolean
  readonly loopLabel: string
  onLoop(): void
}

/** What Transpose moves (the song's own semitones, from the written key) and where it lands. */
export interface BandTranspose {
  /** Semitones from the written key, within `TRANSPOSITION_RANGE`. */
  readonly by: number
  /** The key it lands in ("A♭ major"). */
  readonly key: string
  /** The written key ("G major"), for Back to it. */
  readonly home: string
  onBy(by: number): void
}

/** A row's − and + (the board's `qb`): 40 round, bare, dimmed at its end (44 on a phone page). */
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
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-pill text-foreground transition-colors duration-150 ease-out hover:bg-muted disabled:cursor-default disabled:opacity-50 disabled:hover:bg-transparent"
    >
      {children}
    </button>
  )
}

/** A value between its − and + at the row's end (the board's 44-wide tabular value at 15). */
function Stepped({ value, less, more }: { value: string; less: ReactNode; more: ReactNode }) {
  return (
    <span className="flex shrink-0 items-center gap-1">
      {less}
      <span className="min-w-11 text-center text-[0.9375rem] tabular-nums">{value}</span>
      {more}
    </span>
  )
}

/** The metronome's mode (Count-in, On, Off) from the click and the count-in, and how to set it. */
export function useMetronome(playback: BandPlayback) {
  const settings = useSettingsStoreApi()
  const { countdown } = useSettings(selectPlayback)
  const metronome: Metronome = playback.click ? 'on' : countdown === 'none' ? 'off' : 'countIn'
  const setMetronome = (next: Metronome) => {
    setPlayback(settings, { countdown: next === 'off' ? 'none' : 'audible' })
    playback.onClick(next === 'on')
  }
  return { metronome, setMetronome, cycleMetronome: () => setMetronome(NEXT[metronome]) }
}

/** Playback speed, a row with − and + (Flat's 0.2× to 2.0×, by 0.1). */
export function SpeedRow({ playback }: { playback: BandPlayback }) {
  const { t } = useTranslation('player')
  // The speed as a share of the score's tempo, one decimal, as Flat's 1.0×.
  const speed = Math.round(playback.speed * 10) / 10
  const toSpeed = (next: number) =>
    playback.onSpeed(Math.min(SPEED.max, Math.max(SPEED.min, Math.round(next * 10) / 10)))
  return (
    <GroupRow label={t('band.speed')}>
      <Stepped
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
    </GroupRow>
  )
}

/** Transpose's rows (the board's TRROWS): Semitones − +, the key it lands in, Back to the written key. */
export function TransposeRows({ transpose }: { transpose: BandTranspose }) {
  const { t } = useTranslation('player')
  return (
    <>
      <GroupRow label={t('band.semitones')}>
        <Stepped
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
      </GroupRow>
      <GroupRow label={t('band.key')}>
        <span className="me-2 text-muted-foreground">{transpose.key}</span>
      </GroupRow>
      {transpose.by === 0 ? null : (
        <button
          type="button"
          onClick={() => transpose.onBy(0)}
          className="min-h-11 w-full cursor-pointer px-3 text-left text-[0.9375rem] text-link"
        >
          {t('band.backTo', { key: transpose.home })}
        </button>
      )}
    </>
  )
}

/**
 * The band of the Player and the editor on a laptop, one in Practice and Edit (R74, PlayerDesk's and
 * EditorLaptop's `BANDHDR`; Flat's new band, FLAT_PLAYER_AND_PIANO §1.1): ✕; the song's name over its
 * version, its menu; Go to start, Play with Playback options under ▾ (speed, and in Practice Mode and
 * Hands), the metronome cycling Count-in · On · Off, Loop; the key pill (Transpose); the MIDI cable (its
 * keyboard); Practice | Edit; then at its end Version history and Piano keys (Piano 3D · 2D · Off, Labels).
 */
export function ScoreBand({
  title,
  version,
  acts,
  playback,
  practiceRows,
  transpose,
  mode,
  onPractice,
  onEdit,
  waiting,
  keysShown,
  onKeysShown,
  end,
  popped,
  onPopped,
}: {
  title: string
  /** The version open, under the name ("Simplified"). */
  version?: string | undefined
  /** The name's menu: the song's acts. */
  acts: readonly MenuItem[]
  playback: BandPlayback
  /** Practice's own rows in Playback options (Mode, Hands), under Playback speed. */
  practiceRows?: ReactNode
  transpose?: BandTranspose | undefined
  mode: 'practice' | 'edit'
  onPractice(): void
  /** Edit, where the score can be edited: none, no Practice | Edit (a lesson's run). */
  onEdit?: (() => void) | undefined
  /** Why Practice waits (a take recording). */
  waiting?: string | undefined
  /** What stands in the keys' place, chosen in Piano keys' popover. */
  keysShown: PianoKeysShown
  onKeysShown: (shown: PianoKeysShown) => void
  /** What stands at the band's end, before Piano keys. */
  end?: ReactNode
  /** The band's popover open: Search for an act opens Transpose and Playback options. */
  popped: Popped | null
  onPopped: (popped: Popped | null) => void
}) {
  const { t } = useTranslation(['player', 'common'])
  const { metronome, cycleMetronome } = useMetronome(playback)
  const pop = (which: Popped) => ({
    open: popped === which,
    onOpenChange: (open: boolean) => onPopped(open ? which : null),
    band: true,
    // 1 under the 64 band, the board's top 65 (the buttons end 12 above the band's foot)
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
              {practiceRows}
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
          <MidiKeyboardRows surface="band" sound />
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
