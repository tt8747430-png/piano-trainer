import { useTranslation } from 'react-i18next'
import { cn } from './lib/cn'

export function NextMark({ size }: { size?: 'row' }) {
  const { t } = useTranslation('learn')
  return (
    <span
      className={cn(
        'flex shrink-0 items-center rounded-control px-3 font-bold text-link ring-[1.5px] ring-primary ring-inset',
        size === 'row' ? 'h-6.5 text-footnote' : 'h-6 text-xs',
      )}
    >
      {t('upNext')}
    </span>
  )
}
