import { useTranslation } from 'react-i18next'

import { useClearsToast } from './use-clears-toast'

/**
 * The count-in's beat, large over the music while a count-in sounds (ADR 0105, Chordify's): the
 * beats left, 4 3 2 1, each as its click sounds; nothing once the music plays. The Player's Listen
 * and the Chord player's Play show it, centred on the music (beside the Chord player's rail and panel,
 * as its toast, `data-toast-over`). A screen reader hears each as Count-in and its number. A toast left
 * from before steps aside as it starts, as for a sheet: nothing lies over the beats.
 */
export function CountInBeat({ count }: { count: number | null }) {
  const { t } = useTranslation('common')
  useClearsToast(count !== null)
  if (count === null) return null
  return (
    <div
      role="status"
      data-slot="count-in"
      className="pointer-events-none fixed inset-0 z-30 grid place-items-center"
    >
      <span className="sr-only">{t('counting', { count })}</span>
      <span
        key={count}
        aria-hidden
        className="text-[min(40vw,40dvh,12rem)] leading-none font-bold text-foreground/85 tabular-nums drop-shadow-sm duration-150 motion-safe:animate-in motion-safe:fade-in motion-safe:zoom-in-75"
      >
        {count}
      </span>
    </div>
  )
}
