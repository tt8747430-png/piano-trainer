import { TriangleAlert, X } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from './Button'
import { cn } from './lib/cn'

const TONES = {
  destructive: 'border-destructive-text/25 bg-destructive-soft text-destructive-text',
  warning: 'border-tint-orange-text/25 bg-tint-orange text-tint-orange-text',
} as const

export function Notice({
  line,
  detail,
  tone = 'destructive',
  onClose,
  children,
}: {
  line: string
  detail?: string
  tone?: keyof typeof TONES
  onClose: () => void
  children?: ReactNode
}) {
  const { t } = useTranslation('common')
  return (
    <div
      role="alert"
      className={cn(
        'pointer-events-auto grid grid-cols-[auto_minmax(0,1fr)_auto] gap-x-3 rounded-card border py-1 ps-4 pe-1',
        TONES[tone],
      )}
    >
      <TriangleAlert aria-hidden className="mt-3 size-5" />
      <div className="flex flex-col gap-1 py-3">
        <p className="font-semibold text-pretty">{line}</p>
        {detail === undefined ? null : <p className="text-sm text-pretty">{detail}</p>}
        {children ? <div className="mt-2 flex flex-wrap gap-3">{children}</div> : null}
      </div>
      <Button
        tone="ghost"
        icon={X}
        label={t('notice.close')}
        className="text-current hover:bg-current/10 hover:text-current"
        onClick={onClose}
      />
    </div>
  )
}
