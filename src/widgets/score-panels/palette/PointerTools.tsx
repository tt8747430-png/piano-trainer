import { Hand } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/shared/lib'
import { ToolKey } from '@/shared/ui/ToolKey'
import { ACTION_BUTTON } from '@/features/edit-score'

export function PointerTools({ hand, onHand }: { hand: boolean; onHand: (hand: boolean) => void }) {
  const { t } = useTranslation('editor')
  return (
    <ToolKey
      label={t('status.hand')}
      tip={t('status.hand')}
      tipSide="top"
      pressed={hand}
      onClick={() => onHand(!hand)}
      className={cn(ACTION_BUTTON, 'text-foreground')}
    >
      <Hand aria-hidden />
    </ToolKey>
  )
}
