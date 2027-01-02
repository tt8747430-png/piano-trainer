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
import { use, useRef, useState, type ComponentProps, type ReactNode } from 'react'
import { PanelEdge } from './PanelEdge'
import { sizedBy } from './panel-size'
import { Ground } from './Ground'
import { HiddenPanel } from './HiddenPanel'
import { RAIL_PANEL, usePanelHidden } from './panel-memory'
import { useTranslation } from 'react-i18next'
import { cn } from './lib/cn'
import { elementsIn } from './lib/elements'
import { Button } from './Button'
import { RailTools, type RailSearch } from './RailTools'
import { ActionMenu } from './ActionMenu'
import { RAIL_PLACE } from './place-look'
import { TabPanel } from './TabPanel'
import { useFloatingPanel } from './use-floating-panel'
import { useFocusKept } from './use-focus-kept'
import { InRail, PANEL_MODES, type PanelMode, type PanelWindow } from './rail-panel'

interface RailPlace<Value extends string> {
  readonly value: Value
  readonly label: string
  readonly icon: LucideIcon
  readonly tip?: string | undefined
}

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
  const withPanels = (own: RailSearch): RailSearch =>
    'actions' in own
      ? {
          ...own,
          more: () => [
            ...(own.more?.() ?? []),
            ...places.map((place) => ({
              id: place.value,
              label: place.tip ?? place.label,
              icon: place.icon,
              run: () => onValue(place.value),
            })),
          ],
        }
      : own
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
        {...sizedBy('rail-foot')}
        className={cn(
          'relative flex w-rail shrink-0 flex-col bg-card line-e',
          value !== null &&
            win?.mode === 'bottom' &&
            '-mb-[var(--live-rail-foot,var(--panel-rail-foot))]',
        )}
      >
        <Tabs.List
          aria-label={label}
          className="scroll-fade-end flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto py-2 scrollbar-none"
        >
          {places.map((place) => (
            <Tabs.Tab
              key={place.value}
              value={place.value}
              title={place.tip}
              onClick={(event) => {
                event.currentTarget.scrollIntoView({ block: 'nearest' })
                onValue(place.value === value ? null : place.value)
              }}
              className={RAIL_PLACE}
            >
              <place.icon aria-hidden className="size-6" />
              {place.label}
            </Tabs.Tab>
          ))}
        </Tabs.List>
        <div className="flex shrink-0 flex-col items-center gap-1 py-1 line-t">
          {search ? <RailTools {...withPanels(search)} /> : null}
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
          <PanelEdge {...RAIL_PANEL} side="right" label={t('resize.width')} folded onFold={fold} />
        ) : null}
      </nav>
      <InRail value={{ value, win, fold, hidden }}>{panel}</InRail>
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
    'absolute right-0 bottom-0 z-bar h-[var(--live-rail-foot,var(--panel-rail-foot))] border-t border-border bg-card',
  max: 'absolute inset-y-0 right-0 z-bar bg-card',
  float: 'fixed z-bar h-[var(--live-rail-float,var(--panel-rail-float))] layer',
} as const

const BESIDE_RAIL = { bottom: 'left-rail', max: 'left-rail' } as const
const RAIL_HIDDEN = { bottom: 'left-0', max: 'left-8' } as const

const STACKED = 'flex min-h-full flex-col gap-4'
const IN_COLUMNS = 'columns-[21.25rem] gap-x-8 *:mb-4 *:break-inside-avoid'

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
        chosen: each === value,
        onSelect: () => onPlace(each),
      }))}
    />
  )
}

const EDGES = {
  left: [{ ...RAIL_PANEL, side: 'right' }],
  right: [{ ...RAIL_PANEL, side: 'left' }],
  bottom: [{ panel: 'rail-foot', side: 'top', start: 280, least: 200, most: 640 }],
  float: [
    { ...RAIL_PANEL, side: 'left' },
    { panel: 'rail-float', side: 'bottom', start: 640, least: 240, most: 960 },
  ],
  max: [],
} as const satisfies Record<PanelMode, readonly Partial<ComponentProps<typeof PanelEdge>>[]>

export function RailPanel({
  title,
  back,
  children,
}: {
  title: ReactNode
  back?: WayBack | undefined
  children: ReactNode
}) {
  const wayBack = useWayBack(back)
  const { t } = useTranslation('common')
  const rail = use(InRail)
  const win = rail?.win ?? null
  const mode = win?.mode ?? 'left'
  const { style, drag } = useFloatingPanel(win)
  const floats = style !== undefined
  const side = mode === 'left' || mode === 'right'
  return (
    <TabPanel
      value={rail?.value ?? null}
      render={<section />}
      style={style}
      data-mode={mode}
      {...sizedBy('rail', 'rail-foot', 'rail-float')}
      className={cn(
        'flex min-h-0 shrink-0 flex-col',
        side || floats ? 'w-[var(--live-rail,var(--panel-rail))]' : null,
        PANEL_PLACE[mode],
        mode === 'bottom' || mode === 'max'
          ? (rail?.hidden ? RAIL_HIDDEN : BESIDE_RAIL)[mode]
          : null,
      )}
    >
      <header
        onPointerDown={drag}
        className={cn(
          'flex h-14 shrink-0 items-center gap-1 pr-2 line-b',
          back ? 'pl-2' : 'pl-4',
          floats && 'cursor-grab touch-none active:cursor-grabbing',
        )}
      >
        {back ? <Button {...wayBack} /> : null}
        <h2 className="part-title line-clamp-2 min-w-0 flex-1 leading-tight">{title}</h2>
        {win ? <PanelPlaceMenu places={PANEL_MODES} value={win.mode} onPlace={win.onMode} /> : null}
        <Button tone="ghost" icon={X} label={t('hidePanel')} onClick={() => rail?.fold(true)} />
      </header>
      <div className="scroll-fade-end relative min-h-0 flex-1 overflow-y-auto px-4 pt-4 pb-6">
        <div className={side || floats ? STACKED : IN_COLUMNS}>
          <Ground is="panel">{children}</Ground>
        </div>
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
