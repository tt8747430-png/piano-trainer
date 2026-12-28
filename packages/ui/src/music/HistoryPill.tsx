import { Clock } from 'lucide-react'
import { useTranslation } from 'react-i18next'

export function HistoryPill({ when, onOpen }: { when: string; onOpen: () => void }) {
  const { t } = useTranslation('player')
  return (
    <button
      type="button"
      aria-label={t('history.open', { when: when })}
      title={t('history.title')}
      onClick={onOpen}
      className="flex h-10 shrink-0 cursor-pointer items-center gap-2 rounded-control pr-4 pl-3 text-sm font-medium whitespace-nowrap text-inverse-foreground shadow-[inset_0_0_0_1px_var(--color-inverse-muted)] transition-colors duration-quick hover:duration-0 ease-out hover:bg-inverse-foreground/10"
    >
      <Clock aria-hidden className="size-4.5" strokeWidth={2} />
      <span className="hidden xl:inline">{t('history.saved', { when: when })}</span>
    </button>
  )
}
