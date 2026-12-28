import { PlayGlyph } from '@piano/ui/music'
import { ChevronDown, ChevronUp, Minus, Square } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { ARRANGER_NUMBERS, MAINS, mainOf, SECTION } from '@piano/music/arrangement'
import { cn } from '@piano/ui/lib'
import { Toolbar } from '@piano/ui'
import { ToolbarItem } from '@piano/ui/primitives/toolbar'
import type { ArrangerPanel } from '../model/use-arranger-play'

const ROMAN = { 1: 'I', 2: 'II', 3: 'III' } as const

export type ArrangerSize = 'full' | 'compact' | 'minimized'

type ArrangerPlace = 'panel' | 'dock' | 'phone' | 'header'

const FLOATING = 'rounded-card bg-card layer-shadow'

const SURFACE: Readonly<Record<ArrangerPlace, string>> = {
  panel: 'card',
  dock: FLOATING,
  phone: FLOATING,
  header: 'rounded-card bg-card',
}

function Lamp({
  on,
  label,
  spoken,
  className,
  disabled = false,
  onClick,
}: {
  on: boolean
  label: ReactNode
  spoken?: string
  className?: string
  disabled?: boolean
  onClick(): void
}) {
  return (
    <ToolbarItem>
      <button
        type="button"
        disabled={disabled}
        aria-pressed={on}
        aria-label={spoken}
        title={spoken}
        onClick={onClick}
        className={cn(
          'h-11 min-w-11 rounded-inner px-1.5 text-sm font-bold whitespace-nowrap transition-colors duration-quick hover:duration-0 ease-out disabled:opacity-50',
          on
            ? 'bg-chosen text-chosen-foreground ring-2 ring-chosen-edge ring-inset'
            : 'bg-card text-foreground line-out enabled:hover:bg-muted',
          className,
        )}
      >
        {label}
      </button>
    </ToolbarItem>
  )
}

function Group({
  label,
  columns,
  grow,
  children,
}: {
  label: string
  columns: number
  grow: number
  children: ReactNode
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className="flex min-w-0 flex-col gap-1"
      style={{ flex: `${grow} 1 0` }}
    >
      <span aria-hidden className="text-xs font-semibold text-muted-foreground">
        {label}
      </span>
      <div
        className="grid gap-1"
        style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
      >
        {children}
      </div>
    </div>
  )
}

export function ArrangerStrip({
  panel,
  device,
  size,
  place,
  wide = false,
  onSize,
}: {
  panel: ArrangerPanel
  device: string
  size: ArrangerSize
  place: ArrangerPlace
  wide?: boolean
  onSize(size: ArrangerSize): void
}) {
  const { t } = useTranslation(['practice', 'common'])
  const section = panel.section
  const main = section === null ? null : mainOf(section)
  const status = panel.status
  const title = panel.running
    ? main
      ? t('chordPlayer.arranger.playingMain', { device, main })
      : t('chordPlayer.arranger.playing', { device })
    : t('chordPlayer.arranger.stopped', { device })
  const line =
    status === null
      ? t('common:midi.connecting')
      : status.state === 'connected'
        ? t('common:midi.connected', { devices: [status.device] })
        : t(
            `chordPlayer.arranger.alone.${status.state === 'no-device' ? 'noDevice' : status.state}`,
          )
  const retry =
    status?.state === 'no-device' || status?.state === 'denied' || status?.state === 'failed' ? (
      <ToolbarItem>
        <button
          type="button"
          onClick={panel.reconnect}
          className="relative h-9 shrink-0 rounded-control bg-muted px-3.5 text-sm font-semibold transition-colors duration-quick hover:duration-0 ease-out before:absolute before:inset-x-0 before:-inset-y-1 before:content-[''] hover:brightness-95"
        >
          {t('common:midi.retry')}
        </button>
      </ToolbarItem>
    ) : null
  const dot = (
    <span
      aria-hidden
      className={cn(
        'size-2 shrink-0 rounded-full',
        panel.running ? 'bg-success' : 'bg-muted-foreground',
      )}
    />
  )
  const startStop = (
    <Lamp
      disabled={!panel.playable}
      on={panel.running}
      label={t('chordPlayer.arranger.startStop')}
      className="min-w-22 shrink-0"
      onClick={panel.toggle}
    />
  )
  const minimize = (
    <HeadButton label={t('chordPlayer.arranger.minimize')} onClick={() => onSize('minimized')}>
      <Minus aria-hidden />
    </HeadButton>
  )
  const mainLamps = MAINS.map((each) => (
    <Lamp
      key={each}
      on={main === each}
      label={each}
      spoken={t('chordPlayer.arranger.main', { main: each })}
      onClick={() =>
        panel.press(main === each && panel.running ? SECTION.fill[each] : SECTION.main[each])
      }
    />
  ))
  if (size === 'minimized') {
    const named = main
      ? t('chordPlayer.arranger.pill', { device, main: t('chordPlayer.arranger.main', { main }) })
      : device
    return (
      <div className="relative w-fit">
        <button
          type="button"
          aria-label={t('chordPlayer.arranger.pillLabel', { name: named })}
          onClick={() => onSize('full')}
          className="flex h-11 items-center gap-2 rounded-control docked pr-3 pl-3.5 text-sm font-semibold whitespace-nowrap transition-colors duration-quick hover:duration-0 ease-out hover:bg-muted [&_svg]:size-[18px]"
        >
          {dot}
          {named}
          <ChevronUp aria-hidden />
        </button>
      </div>
    )
  }
  if (size === 'compact')
    return (
      <Toolbar
        label={t('chordPlayer.arranger.strip', { device })}
        className={cn(
          'relative flex w-full min-w-0 items-center gap-2 pr-2 pl-3',
          place === 'header' ? 'h-12' : 'h-16',
          SURFACE[place],
        )}
      >
        {dot}
        {place === 'header' ? null : wide ? (
          startStop
        ) : (
          <Lamp
            disabled={!panel.playable}
            on={panel.running}
            label={
              panel.running ? (
                <Square aria-hidden className="fill-current" strokeWidth={0} />
              ) : (
                <PlayGlyph playing={false} />
              )
            }
            spoken={t('chordPlayer.arranger.startStop')}
            className="grid w-11 shrink-0 place-items-center [&_svg]:size-4.5"
            onClick={panel.toggle}
          />
        )}
        <div
          role="group"
          aria-label={t('chordPlayer.arranger.mainLabel')}
          className="grid min-w-0 flex-1 grid-cols-4 gap-1 [&>button]:relative [&>button]:min-w-0 [&>button]:before:absolute [&>button]:before:inset-y-0 [&>button]:before:-inset-x-0.5 [&>button]:before:content-['']"
        >
          {mainLamps}
        </div>
        <div className="ml-auto flex shrink-0">
          <HeadButton label={t('chordPlayer.arranger.full')} onClick={() => onSize('full')}>
            <ChevronUp aria-hidden />
          </HeadButton>
          {wide ? null : minimize}
        </div>
      </Toolbar>
    )
  const intro = (
    <Group label={t('chordPlayer.arranger.introLabel')} columns={3} grow={3}>
      {ARRANGER_NUMBERS.map((n) => (
        <Lamp
          key={n}
          on={section === SECTION.intro[n]}
          label={ROMAN[n]}
          spoken={t('chordPlayer.arranger.intro', { n: ROMAN[n] })}
          onClick={() => panel.press(SECTION.intro[n])}
        />
      ))}
    </Group>
  )
  const mains = (
    <Group label={t('chordPlayer.arranger.mainLabel')} columns={5} grow={5}>
      {mainLamps}
      <Lamp
        on={section === SECTION.break}
        label={t('chordPlayer.arranger.into.break')}
        onClick={() => panel.press(SECTION.break)}
      />
    </Group>
  )
  const endings = (
    <Group label={t('chordPlayer.arranger.endingRit')} columns={3} grow={3}>
      {ARRANGER_NUMBERS.map((n) => (
        <Lamp
          key={n}
          on={section === SECTION.ending[n]}
          label={ROMAN[n]}
          spoken={t('chordPlayer.arranger.ending', { n: ROMAN[n] })}
          onClick={() => panel.press(SECTION.ending[n])}
        />
      ))}
    </Group>
  )
  return (
    <Toolbar
      label={t('chordPlayer.arranger.strip', { device })}
      className={cn('relative flex w-full min-w-0 flex-col gap-2 p-3', SURFACE[place])}
    >
      <div className="flex min-h-10 items-center gap-2">
        {dot}
        <span className="min-w-0 flex-1 truncate text-sm font-semibold">{title}</span>
        {startStop}
        {place === 'panel' ? null : (
          <>
            <HeadButton label={t('chordPlayer.arranger.compact')} onClick={() => onSize('compact')}>
              <ChevronDown aria-hidden />
            </HeadButton>
            {minimize}
          </>
        )}
      </div>
      <div className="-mt-1 flex min-h-11 items-center gap-3">
        <p
          aria-live="polite"
          className="min-w-0 flex-1 text-sm/[1.35] text-pretty text-muted-foreground"
        >
          {line}
        </p>
        {retry}
      </div>
      {wide ? (
        <div className="flex gap-4">
          {intro}
          {mains}
          {endings}
        </div>
      ) : (
        <>
          {mains}
          <div className="flex gap-3">
            {intro}
            {endings}
          </div>
        </>
      )}
    </Toolbar>
  )
}

function HeadButton({
  label,
  onClick,
  children,
}: {
  label: string
  onClick(): void
  children: ReactNode
}) {
  return (
    <ToolbarItem>
      <button
        type="button"
        aria-label={label}
        title={label}
        onClick={onClick}
        className="-my-0.5 grid size-11 shrink-0 place-items-center rounded-control text-muted-foreground transition-colors duration-quick hover:duration-0 ease-out hover:bg-muted hover:text-foreground [&_svg]:size-5"
      >
        {children}
      </button>
    </ToolbarItem>
  )
}
