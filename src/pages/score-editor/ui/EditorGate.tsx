import { X } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { cn, useUp } from '@/shared/lib'
import { Button } from '@/shared/ui/primitives/button'
import { SCORE_SCREEN, ScoreBar } from '@/widgets/practice-player'

export function EditorGate({ children }: { children: ReactNode }) {
  const { t } = useTranslation('common')
  const up = useUp()
  return (
    <div className={cn(SCORE_SCREEN, 'pt-0')}>
      <ScoreBar
        lead={
          <Button variant="bar" size="icon" aria-label={t('close')} title={t('close')} onClick={up}>
            <X aria-hidden />
          </Button>
        }
        actions={null}
      />
      <main data-area="work" className="flex flex-col justify-center pb-15">
        {children}
      </main>
    </div>
  )
}
