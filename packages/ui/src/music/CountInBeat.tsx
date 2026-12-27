import { useTranslation } from 'react-i18next'

import { useClearsToast } from '../use-clears-toast'

export function CountInBeat({ count }: { count: number | null }) {
  const { t } = useTranslation('common')
  useClearsToast(count !== null)
  if (count === null) return null
  return (
    <div
      role="status"
      data-slot="count-in"
      className="pointer-events-none fixed inset-0 z-40 grid place-items-center"
    >
      <span className="sr-only">{t('counting', { count })}</span>
      <span
        key={count}
        aria-hidden
        className="text-[min(40vw,40dvh,12rem)] leading-none font-bold text-foreground/85 tabular-nums drop-shadow-sm duration-quick motion-safe:animate-in motion-safe:fade-in motion-safe:zoom-in-95"
      >
        {count}
      </span>
    </div>
  )
}
