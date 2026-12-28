import { Hand } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@piano/ui'

export function PointerTools({ hand, onHand }: { hand: boolean; onHand: (hand: boolean) => void }) {
  const { t } = useTranslation('editor')
  return (
    <Button
      tone="ghost"
      icon={Hand}
      label={t('status.hand')}
      pressed={hand}
      onClick={() => onHand(!hand)}
    />
  )
}
