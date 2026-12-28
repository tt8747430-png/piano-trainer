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
      className="pointer-events-auto flex flex-col gap-2 rounded-menu bg-destructive-soft px-4 pt-4 pb-3 text-destructive-text shadow-(--elevation-menu)"
    >
      <p className="font-bold text-pretty">{line}</p>
      {detail === undefined ? null : <p className="text-sm/[1.4] text-pretty">{detail}</p>}
      <div className="flex justify-end gap-1 *:h-11 *:text-subhead">
        <Button
          variant="ghost"
          aria-label={t('notice.close')}
          className="px-3 font-normal text-destructive-text hover:bg-destructive-text/10 hover:text-destructive-text"
          onClick={onClose}
        >
          {t('close')}
        </Button>
        {children}
      </div>
    </div>
  )
}
