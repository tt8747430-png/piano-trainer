import { ChevronDown, Repeat, X } from 'lucide-react'
import { Tabs } from '@base-ui/react/tabs'
import { type ComponentProps, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { cn, useUp } from '@/shared/lib'
import { keyHint, useShortcutsPlatform, type Combo } from '@/shared/lib/shortcuts'
import { MetronomeIcon } from './icons/MetronomeIcon'
import { useModeTabs, type ScoreMode } from './mode-tabs'
import { Toolbar, ToolbarItem } from './Toolbar'

export const COARSE_REACH =
  "pointer-coarse:before:absolute pointer-coarse:before:-inset-0.5 pointer-coarse:before:content-['']"
const ROUND = cn(
  'relative grid size-10 shrink-0 cursor-pointer place-items-center rounded-pill transition-colors duration-quick hover:duration-0 ease-out disabled:cursor-default disabled:opacity-50',
  COARSE_REACH,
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

interface RoundProps extends Omit<ComponentProps<'button'>, 'aria-label' | 'title' | 'children'> {
  label: string
  tip?: string
  children: ReactNode
}

function Round({ label, tip = label, className, children, ...props }: RoundProps) {
  return (
    <ToolbarItem>
      <button
        type="button"
        aria-label={label}
        title={tip}
        {...props}
        className={cn(ROUND, className)}
      >
        {children}
      </button>
    </ToolbarItem>
  )
}

export function BandClose() {
  const { t } = useTranslation('common')
  const up = useUp()
  return (
    <Round label={t('close')} onClick={up}>
      <X aria-hidden className="size-5" strokeWidth={2} />
    </Round>
  )
}

export function BandButton({ open, className, ...props }: RoundProps & { open?: boolean }) {
  return (
    <Round {...props} className={cn(open ? 'bg-on-band/14' : 'hover:bg-on-band/10', className)} />
  )
}

export function BandPill({
  label,
  value,
  className,
  ...props
}: { label: string; value: string } & Omit<ComponentProps<'button'>, 'children'>) {
  const { t } = useTranslation('common')
  return (
    <ToolbarItem>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-label={t('pickedValue', { value, label })}
        title={label}
        {...props}
        className={cn(
          'relative flex h-10 shrink-0 cursor-pointer items-center gap-1 rounded-pill bg-on-band pr-3 pl-4 text-sm font-semibold whitespace-nowrap text-band tabular-nums',
          COARSE_REACH,
          className,
        )}
      >
        {value}
        <ChevronDown aria-hidden className="size-4" strokeWidth={2} />
      </button>
    </ToolbarItem>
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
    <Toolbar label={t('transport')} className="flex shrink-0 items-center gap-2">
      <Round
        label={t('goToStart')}
        tip={tip(t('goToStart'), keys.start)}
        disabled={!canPlay}
        onClick={onStart}
        className="bg-on-band text-band"
      >
        <GoToStartGlyph className="size-4.5" />
      </Round>
      <div role="group" aria-label={playLabel} className="flex shrink-0 items-center gap-0.5">
        <Round
          label={playLabel}
          tip={tip(playLabel, keys.play)}
          disabled={!canPlay}
          onClick={onPlay}
          className="bg-primary text-band"
        >
          <PlayGlyph playing={playing} className="size-5" />
        </Round>
        {options}
      </div>
      <Round
        label={metronomeLabel}
        aria-pressed={metronome}
        onClick={onMetronome}
        className="bg-on-band text-band"
      >
        <MetronomeIcon aria-hidden className="size-4.5" />
        {metronome ? null : (
          <span
            aria-hidden
            className="absolute h-[1.5px] w-5.5 -rotate-45 rounded-[1px] bg-current"
          />
        )}
      </Round>
      <Round
        label={loopLabel}
        tip={tip(loopLabel, keys.loop)}
        aria-pressed={loop}
        disabled={!canPlay}
        onClick={onLoop}
        className={cn('bg-on-band', loop ? 'text-bar-on' : 'text-band')}
      >
        <Repeat aria-hidden className="size-4.5" strokeWidth={2} />
      </Round>
      {children}
    </Toolbar>
  )
}

export function BandOptions({
  open,
  ...props
}: { open?: boolean } & Omit<ComponentProps<'button'>, 'children'>) {
  const { t } = useTranslation('common')
  return (
    <ToolbarItem>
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
    </ToolbarItem>
  )
}

// A mode shows the score another way. Its tabs sit in the score's band and its panel is the
// screen's work area below, so the screen itself holds the tabs.
export function ModeScreen({
  mode,
  ...props
}: { mode: ScoreMode } & Omit<Tabs.Root.Props, 'value'>) {
  return <Tabs.Root value={mode} {...props} />
}

export function ModePanel({
  mode,
  ...props
}: { mode: ScoreMode } & Omit<Tabs.Panel.Props, 'value'>) {
  // The work area holds its own controls, so it takes no Tab stop, and one would take focus from
  // clicks on the score.
  return <Tabs.Panel value={mode} tabIndex={undefined} {...props} />
}

// The tabs of the mode the screen shows; the screen, a ModeScreen, holds their panel.
export function BandModes(props: Parameters<typeof useModeTabs>[0]) {
  const { label, tabs } = useModeTabs(props)
  return (
    <Tabs.List
      aria-label={label}
      className="flex h-10 shrink-0 items-center gap-0.5 rounded-pill ring-[1.5px] ring-on-band/55 ring-inset"
    >
      {tabs.map(({ which, icon: Icon, label: name, chosen, reason, onClick }) => (
        <Tabs.Tab
          key={which}
          value={which}
          title={reason}
          disabled={reason !== undefined}
          onClick={onClick}
          className={cn(
            'relative flex h-10 shrink-0 cursor-pointer items-center gap-2 rounded-pill px-4 text-subhead font-semibold whitespace-nowrap transition-colors duration-quick hover:duration-0 ease-out aria-disabled:cursor-not-allowed aria-disabled:opacity-50',
            COARSE_REACH,
            chosen ? 'bg-on-band text-band' : 'text-on-band not-aria-disabled:hover:bg-on-band/10',
          )}
        >
          <Icon aria-hidden className="size-4.5" strokeWidth={2} />
          {name}
        </Tabs.Tab>
      ))}
    </Tabs.List>
  )
}
