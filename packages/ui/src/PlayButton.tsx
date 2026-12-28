import { Play, Square, type LucideIcon } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { cn } from './lib/cn'
import { PLAY_LOOK } from './play-look'
import { Button } from './primitives/button'

export function PlayButton({
  label,
  playing,
  onClick,
  look = 'icon',
  icon: Icon = Play,
  tone = 'quiet',
  size = 'default',
  className,
}: {
  label: string
  playing: boolean
  onClick: () => void
  look?: 'icon' | 'labelled'
  icon?: LucideIcon
  tone?: 'quiet' | 'primary'
  size?: 'default' | 'lg'
  className?: string
}) {
  const { t } = useTranslation('common')
  const name = playing ? t('stop') : label
  const labelled = look === 'labelled'
  const place = labelled ? 'inline-start' : undefined
  return (
    <Button
      variant="quiet"
      size={labelled ? size : size === 'lg' ? 'icon-lg' : 'icon'}
      {...(labelled ? {} : { 'aria-label': name, title: name })}
      onClick={onClick}
      className={cn(tone === 'primary' && PLAY_LOOK, className)}
    >
      {playing ? (
        <Square aria-hidden data-icon={place} className="size-4 fill-current" />
      ) : (
        <Icon
          aria-hidden
          data-icon={place}
          className={Icon === Play ? 'fill-current' : undefined}
        />
      )}
      {labelled ? name : null}
    </Button>
  )
}
