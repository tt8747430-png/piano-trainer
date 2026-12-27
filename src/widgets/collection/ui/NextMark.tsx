import { useTranslation } from 'react-i18next'
import { cn } from '@piano/ui/lib'

export function NextMark({ size }: { size?: 'row' }) {
  const { t } = useTranslation('learn')
  return (
    <span
      className={cn(
        'flex shrink-0 items-center rounded-pill px-3 font-bold text-honey-ink ring-[1.5px] ring-primary ring-inset',
        size === 'row' ? 'h-6.5 text-footnote' : 'h-6 text-xs',
      )}
    >
      {t('upNext')}
    </span>
  )
}
