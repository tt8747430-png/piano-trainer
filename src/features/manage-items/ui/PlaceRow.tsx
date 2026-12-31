import { Check } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Button, Chevron, Row } from '@piano/ui'

export function PlaceRow({
  depth = 0,
  tile,
  name,
  note,
  here,
  onPick,
  toggle,
}: {
  depth?: number
  tile: ReactNode
  name: string
  note?: string | undefined
  here: boolean
  onPick: () => void
  toggle?: undefined | { open: boolean; onToggle: () => void }
}) {
  const { t } = useTranslation('songs')
  return (
    <div className="flex items-center" style={{ paddingLeft: `${Math.min(depth, 4) * 1.25}rem` }}>
      <Row
        data-row
        current={here}
        aria-disabled={here || undefined}
        title={name}
        value={here ? undefined : note}
        lead={tile}
        trailing={
          here ? (
            <span className="flex shrink-0 items-center gap-1 text-base font-medium text-muted-foreground">
              <Check aria-hidden className="size-4" />
              {t('move.here')}
            </span>
          ) : null
        }
        className="aria-disabled:cursor-default"
        onClick={here ? undefined : onPick}
      />
      {toggle ? (
        <Button
          tone="ghost"
          aria-expanded={toggle.open}
          label={t(toggle.open ? 'move.collapse' : 'move.expand', {
            name,
          })}
          onClick={toggle.onToggle}
          icon={<Chevron opens="down" />}
        />
      ) : null}
    </div>
  )
}
