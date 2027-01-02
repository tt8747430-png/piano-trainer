import { X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { PROPERTIES_PLACES, type PropertiesPlace } from '@/entities/views'
import { Button, Ground, PanelEdge, PanelPlaceMenu, sizedBy } from '@piano/ui'
import { cn } from '@piano/ui/lib'
import { PropertiesPanel } from './PropertiesPanel'

const WIDE = { panel: 'properties', start: 336, least: 280, most: 520 } as const

const PLACES = {
  bottom: {
    look: 'h-[var(--live-properties-foot,var(--panel-properties-foot))] pt-px line-t',
    edge: { panel: 'properties-foot', side: 'top', start: 296, least: 160, most: 560 },
  },
  left: {
    look: 'w-[var(--live-properties,var(--panel-properties))] line-e',
    edge: { ...WIDE, side: 'right' },
  },
  right: {
    look: 'w-[var(--live-properties,var(--panel-properties))] line-s',
    edge: { ...WIDE, side: 'left' },
  },
} as const

export function PropertiesZone({
  place,
  onPlace,
  onOpen,
}: {
  place: PropertiesPlace
  onPlace: (place: PropertiesPlace) => void
  onOpen: (open: boolean) => void
}) {
  const { t } = useTranslation(['editor', 'common'])
  const { look, edge } = PLACES[place]
  return (
    <section
      aria-label={t('properties.ofSelection')}
      {...sizedBy(edge.panel)}
      className={cn('relative flex min-h-0 shrink-0 flex-col bg-card', look)}
    >
      <div className="scroll-fade-end min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-4">
        <Ground is="panel">
          <PropertiesPanel
            acts={
              <>
                <PanelPlaceMenu places={PROPERTIES_PLACES} value={place} onPlace={onPlace} />
                <Button
                  tone="ghost"
                  icon={X}
                  label={t('common:hidePanel')}
                  onClick={() => onOpen(false)}
                />
              </>
            }
          />
        </Ground>
      </div>
      <PanelEdge
        {...edge}
        label={t(place === 'bottom' ? 'common:resize.height' : 'common:resize.width')}
        onFold={(folded) => onOpen(!folded)}
      />
    </section>
  )
}
