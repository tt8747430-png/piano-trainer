import { Play, Square, type LucideIcon } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { cn } from './lib/cn'
import { Button } from './primitives/button'

export function PlayButton({
  label,
  icon: Icon = Play,
  playing,
  onClick,
  className,
}: {
  label: string
  icon?: LucideIcon
  playing: boolean
  onClick: () => void
  className?: string
}) {
  const { t } = useTranslation('common')
  const name = playing ? t('stop') : label
  return (
    <Button
      variant="outline"
      size="icon"
      aria-label={name}
      title={name}
      onClick={onClick}
      className={cn(
        'shrink-0 rounded-control border-transparent bg-muted hover:bg-(--hairline)',
        className,
      )}
    >
      {playing ? (
        <Square aria-hidden className="size-4 fill-current" />
      ) : (
        <Icon aria-hidden className={Icon === Play ? 'fill-current' : undefined} />
      )}
    </Button>
  )
}
