import { useWayBack, type WayBack } from './use-way-back'
import {
  Maximize2,
  PanelBottom,
  PanelLeft,
  PanelLeftClose,
  PanelRight,
  PictureInPicture2,
  X,
  type LucideIcon,
} from 'lucide-react'
import { Tabs } from '@base-ui/react/tabs'
import {
  use,
  useRef,
  useState,
  type ComponentProps,
  type PointerEvent,
  type ReactNode,
} from 'react'
import { PanelEdge } from './PanelEdge'
import { Ground } from './Ground'
import { HiddenPanel } from './HiddenPanel'
import { usePanelHidden } from './panel-memory'
import { useTranslation } from 'react-i18next'
import { cn } from './lib/cn'
import { elementsIn } from './lib/elements'
import { followPointer } from './lib/follow-pointer'
import { Button } from './Button'
import { RailTools, type RailSearch } from './RailTools'
import { ActionMenu } from './ActionMenu'
import { TabPanel } from './TabPanel'
import { useFocusKept } from './use-focus-kept'
import { InRail, PANEL_MODES, type PanelMode, type PanelWindow } from './rail-panel'

interface RailPlace<Value extends string> {
  readonly value: Value
  readonly label: string
  readonly icon: LucideIcon
  readonly tip?: string | undefined
}

const WIDE = { panel: 'rail', start: 352, least: 280, most: 560 } as const

export function Rail<Value extends string>({
  id,
  label,
  places,
  value,
  onValue,
  search,
  win = null,
  panel,
}: {
  id: string
  label: string
  places: readonly RailPlace<Value>[]
  value: Value | null
  onValue: (value: Value | null) => void
  search?: RailSearch
  win?: PanelWindow | null
  panel?: ReactNode
}) {
  const { t } = useTranslation('common')
  const { hidden, setHidden, strip, hider } = usePanelHidden(id)
  const nav = useRef<HTMLElement>(null)
  const [last, setLast] = useState(value)
  if (value !== null && value !== last) setLast(value)
  useFocusKept(
    value,
    () =>
      elementsIn(nav.current, '[role=tab]', HTMLElement)[
        places.findIndex((place) => place.value === (value ?? last))
      ],
  )
  const fold = (folded: boolean) => onValue(folded ? null : (last ?? places[0]?.value ?? null))
  return (
    <Tabs.Root value={value} orientation="vertical" className="contents">
      {hidden ? (
        <HiddenPanel
          name={label}
          tip={t('showPanel', { panel: label })}
          side="left"
          ref={strip}
          onShow={() => setHidden(false)}
        />
      ) : null}
      <nav
        ref={nav}
        aria-label={label}
        hidden={hidden}
        className="relative flex w-rail shrink-0 flex-col bg-card line-e"
      >
        <Tabs.List
          aria-label={label}
          className="flex min-h-0 flex-1 flex-col overflow-y-auto py-2 scrollbar-none"
        >
          {places.map((place) => (
            <Tabs.Tab
              key={place.value}
              value={place.value}
              title={place.tip}
              onClick={() => onValue(place.value === value ? null : place.value)}
              className="group/place flex min-h-16 shrink-0 cursor-pointer flex-col items-center justify-center gap-1 text-xs/[1.2] font-medium text-foreground focus-visible:-outline-offset-3 data-active:font-semibold data-active:text-chosen-foreground"
            >
              <span className="grid h-8 w-14 place-items-center rounded-control reacts-surface group-hover/place:reacts-hover group-active/place:reacts-press group-data-active/place:chosen-look">
                <place.icon aria-hidden className="size-5.5" />
              </span>
              {place.label}
            </Tabs.Tab>
          ))}
        </Tabs.List>
        <div className="flex shrink-0 flex-col items-center py-1 line-t">
          {search ? <RailTools {...search} /> : null}
          <Button
            ref={hider}
            tone="ghost"
            icon={PanelLeftClose}
            label={t('hidePanel')}
            title={t('hideNamed', { panel: label })}
            onClick={() => setHidden(true)}
          />
        </div>
        {value === null && (win?.mode ?? 'left') === 'left' ? (
          <PanelEdge {...WIDE} side="right" label={t('resize.width')} folded onFold={fold} />
        ) : null}
      </nav>
      <InRail value={{ value, win, fold }}>{panel}</InRail>
    </Tabs.Root>
  )
}

const MODES = {
  left: { name: 'dockLeft', icon: PanelLeft },
  right: { name: 'dockRight', icon: PanelRight },
  bottom: { name: 'dockBottom', icon: PanelBottom },
  float: { name: 'floatPanel', icon: PictureInPicture2 },
  max: { name: 'maximisePanel', icon: Maximize2 },
} as const satisfies Record<PanelMode, { name: string; icon: LucideIcon }>

const PANEL_PLACE = {
  left: 'relative line-e',
  right: 'relative order-3 line-s',
  bottom:
    'absolute inset-x-0 bottom-0 left-rail z-bar h-(--panel-rail-foot) border-t border-border bg-card',
  max: 'absolute inset-y-0 right-0 left-rail z-bar bg-card',
  float: 'fixed z-bar h-(--panel-rail-float) layer',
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
    <ActionMenu
      label={t('panelPlace')}
      align="end"
      button={<Button tone="ghost" icon={MODES[value].icon} label={t('panelPlace')} />}
      actions={places.map((each) => ({
        key: each,
        label: t(MODES[each].name),
        icon: MODES[each].icon,
        checked: each === value,
        onSelect: () => onPlace(each),
      }))}
    />
  )
}

const FLOAT_EDGE = 8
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
  children,
}: {
  title: ReactNode
  back?: WayBack | undefined
  acts?: ReactNode
  children: ReactNode
}) {
  const wayBack = useWayBack(back)
  const { t } = useTranslation('common')
  const rail = use(InRail)
  const win = rail?.win ?? null
  const mode = win?.mode ?? 'left'
  const floating = mode === 'float'
  const side = mode === 'left' || mode === 'right'
  const moving = useRef(false)
  const drag = (event: PointerEvent<HTMLElement>) => {
    if (!win || !floating || event.button !== 0 || moving.current) return
    if (event.target instanceof Element && event.target.closest('button')) return
    event.preventDefault()
    const x = event.clientX
    const y = event.clientY
    const from = win.at
    moving.current = true
    followPointer(
      event,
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
      () => {
        moving.current = false
      },
    )
  }
  return (
    <TabPanel
      value={rail?.value ?? null}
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
        side || floating ? 'w-(--panel-rail)' : null,
        PANEL_PLACE[mode],
      )}
    >
      <header
        onPointerDown={drag}
        className={cn(
          'flex h-14 shrink-0 items-center gap-1 pr-2 line-b',
          back ? 'pl-2' : 'pl-4',
          floating && 'cursor-grab touch-none active:cursor-grabbing',
        )}
      >
        {back ? <Button {...wayBack} /> : null}
        <h2 className="part-title flex-1 truncate">{title}</h2>
        {acts}
        {win ? <PanelPlaceMenu places={PANEL_MODES} value={win.mode} onPlace={win.onMode} /> : null}
        <Button tone="ghost" icon={X} label={t('hidePanel')} onClick={() => rail?.fold(true)} />
      </header>
      <div className={cn('min-h-0 flex-1 px-4 pt-4 pb-6', PANEL_BODY[mode])}>
        <Ground is="panel">{children}</Ground>
      </div>
      {EDGES[mode].map((edge) => (
        <PanelEdge
          key={`${edge.panel}-${edge.side}`}
          {...edge}
          label={t(edge.panel === 'rail' ? 'resize.width' : 'resize.height')}
          onFold={rail?.fold}
        />
      ))}
    </TabPanel>
  )
}
