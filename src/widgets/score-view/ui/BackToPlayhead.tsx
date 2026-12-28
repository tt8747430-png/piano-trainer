import { Button } from '@piano/ui'
import { LocateFixed } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { Follow } from '../model/use-follow'

export function BackToPlayhead({ follow }: { follow: Follow }) {
  const { t } = useTranslation('player')
  if (!follow.paused) return null
  return (
    <div className="pointer-events-none sticky bottom-[calc(var(--float-room,0px)+0.5rem)] z-raised flex justify-center">
      <Button
        tone="quiet"
        icon={LocateFixed}
        className="pointer-events-auto"
        onClick={follow.resume}
      >
        {t('views.backToPlayhead')}
      </Button>
    </div>
  )
}
