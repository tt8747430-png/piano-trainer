import { useTranslation } from 'react-i18next'
import type { TapVerdict } from '@/features/playback'
import { cn } from '@piano/ui/lib'

const TINT: Readonly<Record<TapVerdict, string>> = {
  onTime: 'bg-tint-green text-tint-green-text',
  close: 'bg-tint-green text-tint-green-text',
  early: 'bg-tint-orange text-tint-orange-text',
  late: 'bg-tint-orange text-tint-orange-text',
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
      style={{ height: `calc(${height}px + var(--keys-under, 0px))` }}
      className={cn(
        'flex w-full touch-manipulation flex-col pb-(--keys-under,0px) items-center justify-center gap-1 transition-colors duration-quick ease-out select-none',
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
      <span className="text-2xl tracking-title large-text:text-[10vw]">{t('rhythm.pad')}</span>
      {keysHint ? <span className="text-sm opacity-70">{t('rhythm.keysHint')}</span> : null}
    </button>
  )
}
