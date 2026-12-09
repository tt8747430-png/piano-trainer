import { ChevronDown, History, Music, Pencil, Repeat, X } from 'lucide-react'
import type { ComponentProps, ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { cn, useUp } from '@/shared/lib'
import { keyHint, useShortcutsPlatform, type Combo } from '@/shared/lib/shortcuts'
import { MetronomeIcon } from './icons/MetronomeIcon'

const REACH =
  "pointer-coarse:before:absolute pointer-coarse:before:-inset-0.5 pointer-coarse:before:content-['']"
const ROUND = cn(
  'relative grid size-10 shrink-0 cursor-pointer place-items-center rounded-pill transition-colors duration-150 ease-out disabled:cursor-default disabled:opacity-50',
  REACH,
)

export function Band({ label, children }: { label: string; children: ReactNode }) {
  return (
    <header
      data-band
      aria-label={label}
      className="@container/band relative z-20 flex h-16 shrink-0 items-center gap-3 bg-band pr-4 pl-3 text-on-band"
    >
      {children}
    </header>
  )
}

export function BandClose() {
  const { t } = useTranslation('common')
  const up = useUp()
  return (
    <button type="button" aria-label={t('close')} title={t('close')} onClick={up} className={ROUND}>
      <X aria-hidden className="size-5" strokeWidth={2} />
    </button>
  )
}

export function BandButton({
  label,
  open,
  className,
  children,
  ...props
}: { label: string; open?: boolean; children: ReactNode } & Omit<
  ComponentProps<'button'>,
  'aria-label' | 'children'
>) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      {...props}
      className={cn(ROUND, open ? 'bg-on-band/14' : 'hover:bg-on-band/10', className)}
    >
      {children}
    </button>
  )
}

export function BandPill({
  label,
  value,
  className,
  ...props
}: { label: string; value: ReactNode } & Omit<ComponentProps<'button'>, 'children'>) {
  return (
    <button
      type="button"
      aria-haspopup="dialog"
      title={label}
      {...props}
      className={cn(
        'relative flex h-10 shrink-0 cursor-pointer items-center gap-1 rounded-pill bg-on-band pr-3 pl-4 text-sm font-semibold whitespace-nowrap text-band tabular-nums',
        REACH,
        className,
      )}
    >
      {value}
      <ChevronDown aria-hidden className="size-4" strokeWidth={2} />
    </button>
  )
}

export function GoToStartGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className={className}>
      <rect x="5" y="5" width="2.5" height="14" rx="1" />
      <path d="M19 6.3v11.4a1 1 0 0 1-1.5.86L9.4 13.3a1.5 1.5 0 0 1 0-2.6l8.1-5.26A1 1 0 0 1 19 6.3z" />
    </svg>
  )
}

export function PlayGlyph({ playing, className }: { playing: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className={className}>
      <path
        d={
          playing
            ? 'M7 5h10v14H7z'
            : 'M7 4.5v15a1 1 0 0 0 1.5.86l12-7.5a1 1 0 0 0 0-1.72l-12-7.5A1 1 0 0 0 7 4.5Z'
        }
      />
    </svg>
  )
}

export interface TransportKeys {
  readonly start?: Combo
  readonly play?: Combo
  readonly loop?: Combo
}

export function BandTransport({
  keys = {},
  playing,
  playLabel,
  canPlay = true,
  onStart,
  onPlay,
  options,
  metronome,
  metronomeLabel,
  onMetronome,
  loop,
  loopLabel,
  onLoop,
  children,
}: {
  playing: boolean
  playLabel: string
  canPlay?: boolean
  onStart(): void
  onPlay(): void
  options: ReactNode
  metronome: boolean
  metronomeLabel: string
  onMetronome(): void
  loop: boolean
  loopLabel: string
  onLoop(): void
  children?: ReactNode
  keys?: TransportKeys | undefined
}) {
  const { t } = useTranslation('common')
  const mac = useShortcutsPlatform()
  const tip = (label: string, combo: Combo | undefined) =>
    combo ? keyHint(label, combo, mac) : label
  return (
    <div role="toolbar" aria-label={t('transport')} className="flex shrink-0 items-center gap-2">
      <button
        type="button"
        aria-label={t('goToStart')}
        title={tip(t('goToStart'), keys.start)}
        disabled={!canPlay}
        onClick={onStart}
        className={cn(ROUND, 'bg-on-band text-band')}
      >
        <GoToStartGlyph className="size-4.5" />
      </button>
      <div role="group" aria-label={playLabel} className="flex shrink-0 items-center gap-0.5">
        <button
          type="button"
          aria-label={playLabel}
          title={tip(playLabel, keys.play)}
          disabled={!canPlay}
          onClick={onPlay}
          className={cn(ROUND, 'bg-primary text-band')}
        >
          <PlayGlyph playing={playing} className="size-5" />
        </button>
        {options}
      </div>
      <button
        type="button"
        aria-label={metronomeLabel}
        title={metronomeLabel}
        aria-pressed={metronome}
        onClick={onMetronome}
        className={cn(ROUND, 'bg-on-band text-band')}
      >
        <MetronomeIcon aria-hidden className="size-4.5" />
        {metronome ? null : (
          <span
            aria-hidden
            className="absolute h-[1.5px] w-5.5 -rotate-45 rounded-[1px] bg-current"
          />
        )}
      </button>
      <button
        type="button"
        aria-label={loopLabel}
        title={tip(loopLabel, keys.loop)}
        aria-pressed={loop}
        disabled={!canPlay}
        onClick={onLoop}
        className={cn(ROUND, 'bg-on-band', loop ? 'text-bar-on' : 'text-band')}
      >
        <Repeat aria-hidden className="size-4.5" strokeWidth={2} />
      </button>
      {children}
    </div>
  )
}

export function BandOptions({
  open,
  ...props
}: { open?: boolean } & Omit<ComponentProps<'button'>, 'children'>) {
  const { t } = useTranslation('common')
  return (
    <button
      type="button"
      aria-label={t('playbackOptions')}
      title={t('playbackOptions')}
      aria-haspopup="dialog"
      {...props}
      className={cn(
        'relative grid h-10 w-6 shrink-0 cursor-pointer place-items-center rounded-control text-on-band pointer-coarse:w-11',
        "pointer-coarse:before:absolute pointer-coarse:before:inset-x-0 pointer-coarse:before:-inset-y-0.5 pointer-coarse:before:content-['']",
        open ? 'bg-on-band/14' : 'hover:bg-on-band/10',
      )}
    >
      <ChevronDown aria-hidden className="size-4" strokeWidth={2} />
    </button>
  )
}

export function BandModes({
  mode,
  onPractice,
  onEdit,
  waiting,
}: {
  mode: 'practice' | 'edit'
  onPractice(): void
  onEdit(): void
  waiting?: string | undefined
}) {
  const { t } = useTranslation('common')
  const tab = (which: 'practice' | 'edit', Icon: typeof Music, label: string, act: () => void) => {
    const chosen = mode === which
    const reason = which === 'practice' && !chosen ? waiting : undefined
    return (
      <button
        type="button"
        role="tab"
        aria-selected={chosen}
        title={reason}
        aria-disabled={reason !== undefined || undefined}
        onClick={chosen || reason !== undefined ? undefined : act}
        className={cn(
          'relative flex h-10 shrink-0 cursor-pointer items-center gap-2 rounded-pill px-4 text-[0.9375rem] font-semibold whitespace-nowrap transition-colors duration-150 ease-out aria-disabled:cursor-not-allowed aria-disabled:opacity-50',
          REACH,
          chosen ? 'bg-on-band text-band' : 'text-on-band not-aria-disabled:hover:bg-on-band/10',
        )}
      >
        <Icon aria-hidden className="size-4.5" strokeWidth={2} />
        {label}
      </button>
    )
  }
  return (
    <div
      role="tablist"
      aria-label={t('editMode.label')}
      className="flex h-10 shrink-0 items-center gap-0.5 rounded-pill ring-[1.5px] ring-on-band/55 ring-inset"
    >
      {tab('practice', Music, t('editMode.practice'), onPractice)}
      {tab('edit', Pencil, t('editMode.editing'), onEdit)}
    </div>
  )
}

export function BandHistory({
  saved,
  open,
  onClick,
}: {
  saved: string
  open?: boolean
  onClick(): void
}) {
  const { t } = useTranslation('common')
  const label = t('versionHistory.saved', { when: saved })
  return (
    <button
      type="button"
      aria-label={t('versionHistory.label', { when: saved })}
      title={t('versionHistory.title')}
      aria-pressed={open}
      onClick={onClick}
      className={cn(
        'relative flex h-10 shrink-0 cursor-pointer items-center gap-2 rounded-pill pr-4 pl-3 text-sm font-medium whitespace-nowrap text-on-band ring-[1.5px] ring-on-band/55 ring-inset transition-colors duration-150 ease-out @max-[1279px]/band:w-10 @max-[1279px]/band:justify-center @max-[1279px]/band:p-0',
        open ? 'bg-on-band/14' : 'hover:bg-on-band/10',
        REACH,
      )}
    >
      <History aria-hidden className="size-4.5" strokeWidth={2} />
      <span className="@max-[1279px]/band:hidden">{label}</span>
    </button>
  )
}
