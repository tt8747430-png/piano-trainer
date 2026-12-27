import { Square } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'

export function PlayLabel({ playing, children }: { playing: boolean; children: ReactNode }) {
  const { t } = useTranslation('common')
  return playing ? (
    <>
      <Square data-icon="inline-start" className="fill-current" />
      {t('stop')}
    </>
  ) : (
    children
  )
}
