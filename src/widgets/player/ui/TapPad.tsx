import { useTranslation } from 'react-i18next'
import type { TapVerdict } from '@/features/playback'
import { cn } from '@/shared/lib'

const TINT: Readonly<Record<TapVerdict, string>> = {
  onTime: 'bg-paint-tile-grass',
  close: 'bg-paint-tile-grass',
  early: 'bg-paint-tile-yellow',
  late: 'bg-paint-tile-yellow',
  missed: 'bg-muted',
}

export function TapPad({
  height,
  verdict,
  keysHint,
  onTap,
}: {
  height: number
  verdict: TapVerdict | null
  keysHint: boolean
  onTap: (pageTime: number) => void
}) {
  const { t } = useTranslation('player')
  return (
    <button
      type="button"
      data-slot="tap-pad"
      style={{ height }}
      className={cn(
        'flex w-full touch-manipulation flex-col items-center justify-center gap-1 transition-colors duration-quick ease-out select-none',
        verdict ? TINT[verdict] : 'bg-muted',
      )}
      onPointerDown={(event) => {
        if (event.button !== 0) return
        event.preventDefault()
        onTap(event.timeStamp)
      }}
      onKeyDown={(event) => {
        if (event.key === ' ' || event.key === 'Enter') event.preventDefault()
      }}
    >
      <span className="font-display text-long-title tracking-title">{t('rhythm.pad')}</span>
      {keysHint ? (
        <span className="text-footnote text-muted-foreground">{t('rhythm.keysHint')}</span>
      ) : null}
    </button>
  )
}
