import { TriangleAlert, X } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from './primitives/button'

export function Notice({
  line,
  detail,
  onClose,
  children,
}: {
  line: string
  detail?: string
  onClose: () => void
  children?: ReactNode
}) {
  const { t } = useTranslation('common')
  return (
    <div
      role="alert"
      className="pointer-events-auto grid grid-cols-[auto_minmax(0,1fr)_auto] gap-x-3 rounded-card border border-destructive-text/25 bg-destructive-soft py-1 ps-4 pe-1 text-destructive-text"
    >
      <TriangleAlert aria-hidden className="mt-3 size-5" />
      <div className="flex flex-col gap-1 py-3">
        <p className="font-semibold text-pretty">{line}</p>
        {detail === undefined ? null : <p className="text-sm text-pretty">{detail}</p>}
        {children ? <div className="mt-2 flex flex-wrap gap-3">{children}</div> : null}
      </div>
      <Button
        variant="ghost"
        size="icon"
        aria-label={t('notice.close')}
        className="text-destructive-text hover:bg-destructive-text/10 hover:text-destructive-text"
        onClick={onClose}
      >
        <X aria-hidden />
      </Button>
    </div>
  )
}
