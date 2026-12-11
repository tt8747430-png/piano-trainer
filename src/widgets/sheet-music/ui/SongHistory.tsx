import { Clock } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { SongHistory } from './use-song-history'

export function HistoryPill({ history }: { history: SongHistory }) {
  const { t } = useTranslation('player')
  return (
    <>
      <button
        type="button"
        aria-label={t('history.open', { when: history.when })}
        title={t('history.title')}
        onClick={history.open}
        className="flex h-10 shrink-0 cursor-pointer items-center gap-2 rounded-pill pr-4 pl-3 text-sm font-medium whitespace-nowrap text-on-band shadow-[inset_0_0_0_1px_var(--color-on-band-ring)] transition-colors duration-quick hover:duration-0 ease-out hover:bg-on-band/10"
      >
        <Clock aria-hidden className="size-4.5" strokeWidth={2} />
        <span className="hidden xl:inline">{t('history.saved', { when: history.when })}</span>
      </button>
      {history.layer}
    </>
  )
}
