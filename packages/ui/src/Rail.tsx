import { useWayBack, type WayBack } from './use-way-back'
import { EllipsisVertical, PanelLeftClose, X } from 'lucide-react'
import { Tabs } from '@base-ui/react/tabs'
import { createContext, use, type ComponentProps, type PointerEvent, type ReactNode } from 'react'
import { PanelEdge } from './PanelEdge'
import { HiddenPanel } from './HiddenPanel'
import { usePanelHidden } from './panel-memory'
import { RailButton } from './RailButton'
import { useTranslation } from 'react-i18next'
import { cn } from './lib/cn'
import { followPointer } from './lib/follow-pointer'
import { Button } from './Button'
import { RailActions, type RailSearch } from './RailActions'
import { TabPanel } from './TabPanel'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from './primitives/dropdown-menu'
import { PANEL_MODES, RailPanelWindow, type PanelMode } from './rail-panel'

export function Rail({
  id,
  label,
  value,
  children,
  search,
  panel,
}: {
  id: string
  label: string
  value: string | null
  children: ReactNode
  search?: RailSearch
  panel?: ReactNode
}) {
  const { t } = useTranslation('common')
  const [hidden, setHidden] = usePanelHidden(id)
  return (
    <Tabs.Root value={value} orientation="vertical" className="contents">
      {hidden ? (
        <HiddenPanel
          name={label}
          tip={t('showPanel', { panel: label })}
          side="left"
          onShow={() => setHidden(false)}
        />
      ) : null}
      <nav
        aria-label={label}
        hidden={hidden}
        className="flex w-rail shrink-0 flex-col gap-1 py-2 line-e"
      >
        <Tabs.List
          aria-label={label}
          className="flex min-h-0 flex-col gap-1 overflow-y-auto scrollbar-none"
        >
          {children}
        </Tabs.List>
        <span className="flex-1" />
        {search ? <RailActions {...search} /> : null}
        <RailButton
          label={t('hidePanel')}
          icon={PanelLeftClose}
          tip={t('hideNamed', { panel: label })}
          onClick={() => setHidden(true)}
        />
      </nav>
      <RailOpen value={value}>{panel}</RailOpen>
    </Tabs.Root>
  )
}

const RailOpen = createContext<string | null>(null)

const MODE_LABEL = {
  left: 'dockLeft',
  right: 'dockRight',
  bottom: 'dockBottom',
  float: 'floatPanel',
  max: 'maximisePanel',
} as const

const labelOf = (mode: PanelMode) => MODE_LABEL[mode]

const PANEL_PLACE = {
  left: 'relative line-e',
  right: 'relative order-3 line-s',
  bottom:
    'absolute inset-x-0 bottom-0 left-rail z-30 h-[var(--panel-rail-foot,22.5rem)] border-t border-border bg-card',
  max: 'absolute inset-y-0 right-0 left-rail z-30 bg-card',
  float:
    'fixed z-30 h-[var(--panel-rail-float,40rem)] rounded-card border border-border bg-card elevation-menu',
} as const

const PANEL_BODY = {
  left: 'relative flex flex-col gap-4 overflow-y-auto',
  right: 'relative flex flex-col gap-4 overflow-y-auto',
  float: 'relative flex flex-col gap-4 overflow-y-auto',
  max: 'relative block columns-[340px] gap-x-8 overflow-y-auto [&>div]:contents [&_fieldset]:contents [&_section]:mb-4 [&_section]:break-inside-avoid',
  bottom:
    'block columns-[340px] gap-x-8 overflow-x-auto overflow-y-hidden [column-fill:auto] [&>div]:contents [&_fieldset]:contents [&_section]:mb-4 [&_section]:break-inside-avoid',
} as const

export function PanelPlaceMenu<Place extends PanelMode>({
  places,
  value,
  onPlace,
}: {
  places: readonly Place[]
  value: Place
  onPlace(place: Place): void
}) {
  const { t } = useTranslation('common')
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={<Button tone="ghost" icon={EllipsisVertical} label={t('viewMode')} />}
      />
      <DropdownMenuContent align="end" className="w-60">
        <DropdownMenuRadioGroup value={value} onValueChange={(next: Place) => onPlace(next)}>
          {places.map((each) => (
            <DropdownMenuRadioItem key={each} value={each} closeOnClick className="min-h-11">
              {t(labelOf(each))}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

const FLOAT_EDGE = 8
const WIDE = { panel: 'rail', start: 352, least: 280, most: 560 } as const
const EDGES = {
  left: [{ ...WIDE, side: 'right' }],
  right: [{ ...WIDE, side: 'left' }],
  bottom: [{ panel: 'rail-foot', side: 'top', start: 360, least: 200, most: 640 }],
  float: [
    { ...WIDE, side: 'left' },
    { panel: 'rail-float', side: 'bottom', start: 640, least: 240, most: 960 },
  ],
  max: [],
} as const satisfies Record<PanelMode, readonly Partial<ComponentProps<typeof PanelEdge>>[]>

export function RailPanel({
  title,
  back,
  acts,
  onFold,
  children,
}: {
  title: ReactNode
  back?: WayBack | undefined
  acts?: ReactNode
  onFold(): void
  children: ReactNode
}) {
  const wayBack = useWayBack(back)
  const { t } = useTranslation('common')
  const open = use(RailOpen)
  const win = use(RailPanelWindow)
  const mode = win?.mode ?? 'left'
  const floating = mode === 'float'
  const side = mode === 'left' || mode === 'right'
  const drag = (event: PointerEvent<HTMLElement>) => {
    if (!win || !floating || event.button !== 0) return
    if (event.target instanceof Element && event.target.closest('button')) return
    event.preventDefault()
    const x = event.clientX
    const y = event.clientY
    const from = win.at
    followPointer(
      (moved) =>
        win.onMove({
          right: Math.max(
            FLOAT_EDGE,
            Math.min(window.innerWidth - 120, from.right - (moved.clientX - x)),
          ),
          top: Math.max(
            FLOAT_EDGE,
            Math.min(window.innerHeight - 64, from.top + (moved.clientY - y)),
          ),
        }),
      () => undefined,
    )
  }
  return (
    <TabPanel
      value={open}
      render={<section />}
      style={{
        ...(floating && win
          ? {
              right: win.at.right,
              top: win.at.top,
              maxHeight: `calc(100dvh - ${win.at.top + FLOAT_EDGE * 3}px)`,
            }
          : {}),
      }}
      data-mode={mode}
      className={cn(
        'flex min-h-0 shrink-0 flex-col',
        side || floating ? 'w-[var(--panel-rail,22rem)]' : null,
        PANEL_PLACE[mode],
      )}
    >
      <header
        onPointerDown={drag}
        className={cn(
          'flex h-14 shrink-0 items-center gap-1 pr-2',
          back ? 'pl-2' : 'pl-4',
          floating && 'cursor-grab touch-none active:cursor-grabbing',
        )}
      >
        {back ? <Button {...wayBack} /> : null}
        <h2 className="part-title flex-1 truncate">{title}</h2>
        {acts}
        {win ? <PanelPlaceMenu places={PANEL_MODES} value={win.mode} onPlace={win.onMode} /> : null}
        <Button tone="ghost" icon={X} label={t('hidePanel')} onClick={onFold} />
      </header>
      <div className={cn('min-h-0 flex-1 px-4 pt-3 pb-6', PANEL_BODY[mode])}>{children}</div>
      {EDGES[mode].map((edge) => (
        <PanelEdge
          key={`${edge.panel}-${edge.side}`}
          {...edge}
          label={t(edge.panel === 'rail' ? 'resize.width' : 'resize.height')}
          onFold={onFold}
        />
      ))}
    </TabPanel>
  )
}
