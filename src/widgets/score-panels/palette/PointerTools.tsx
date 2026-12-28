import { Hand } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { ToolButton } from '@piano/ui'

export function PointerTools({ hand, onHand }: { hand: boolean; onHand: (hand: boolean) => void }) {
  const { t } = useTranslation('editor')
  return (
    <ToolButton
      label={t('status.hand')}
      tip={t('status.hand')}
      tipSide="top"
      pressed={hand}
      onClick={() => onHand(!hand)}
    >
      <Hand aria-hidden />
    </ToolButton>
  )
}
