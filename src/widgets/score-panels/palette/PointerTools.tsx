import { Hand, MousePointer2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/shared/lib'
import { ToolKey } from '@/shared/ui/ToolKey'
import { ACTION_BUTTON } from '@/features/edit-score'

export function PointerTools({ hand, onHand }: { hand: boolean; onHand: (hand: boolean) => void }) {
  const { t } = useTranslation('editor')
  return (
    <div role="group" aria-label={t('status.pointer')} className="flex shrink-0 items-center">
      <ToolKey
        label={t('status.select')}
        tip={t('status.select')}
        tipSide="top"
        pressed={!hand}
        onClick={() => onHand(false)}
        className={cn(ACTION_BUTTON, 'text-foreground aria-pressed:bg-chosen')}
      >
        <MousePointer2 aria-hidden />
      </ToolKey>
      <ToolKey
        label={t('status.hand')}
        tip={t('status.hand')}
        tipSide="top"
        pressed={hand}
        onClick={() => onHand(true)}
        className={cn(ACTION_BUTTON, 'text-foreground aria-pressed:bg-chosen')}
      >
        <Hand aria-hidden />
      </ToolKey>
    </div>
  )
}
