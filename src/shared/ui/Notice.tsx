import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/shared/ui/primitives/button'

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
      className="pointer-events-auto flex flex-col gap-2 rounded-menu bg-alert px-4 pt-4 pb-3 text-alert-foreground shadow-(--elevation-3)"
    >
      <p className="font-bold text-pretty">{line}</p>
      {detail === undefined ? null : <p className="text-sm/[1.4] text-pretty">{detail}</p>}
      <div className="flex justify-end gap-1 *:h-11 *:text-subhead">
        <Button
          variant="ghost"
          aria-label={t('notice.close')}
          className="px-3 font-normal text-alert-foreground hover:bg-alert-foreground/10 hover:text-alert-foreground"
          onClick={onClose}
        >
          {t('close')}
        </Button>
        {children}
      </div>
    </div>
  )
}
