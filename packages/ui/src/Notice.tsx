import { TriangleAlert, X } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from './Button'
import { Spinner } from './primitives/spinner'

type NoticeProps = { line: string; children?: ReactNode } & (
  | { kind?: 'failure'; detail?: string; onClose: () => void; busy?: undefined }
  | { kind: 'news'; busy?: boolean; detail?: undefined; onClose?: undefined }
)

function News({ line, busy, children }: { line: string; busy: boolean; children: ReactNode }) {
  return (
    <div
      role="status"
      className="pointer-events-auto flex min-h-13 flex-wrap items-center justify-end gap-x-3 layer py-1 ps-4 pe-1"
    >
      <p className="flex min-h-11 grow items-center gap-2 font-semibold text-pretty">
        {busy ? <Spinner className="size-5 shrink-0" /> : null}
        {line}
      </p>
      {children ? <div className="flex gap-1">{children}</div> : null}
    </div>
  )
}

export function Notice({ kind, line, detail, busy = false, onClose, children }: NoticeProps) {
  const { t } = useTranslation('common')
  if (kind === 'news')
    return (
      <News line={line} busy={busy}>
        {children}
      </News>
    )
  return (
    <div
      role="alert"
      className="pointer-events-auto grid grid-cols-[auto_minmax(0,1fr)_auto] gap-x-3 rounded-card border py-1 ps-4 pe-1 border-destructive-text/25 bg-destructive-soft text-destructive-text"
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
        className="text-current reacts hover:text-current"
        onClick={onClose}
      />
    </div>
  )
}
