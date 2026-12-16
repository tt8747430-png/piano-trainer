import { CircleAlert, LoaderCircle, Lock, Pencil, WifiOff } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Said } from './Said'

const WHY_ICONS = {
  editors: Pencil,
  admins: Lock,
  opening: LoaderCircle,
  offline: WifiOff,
  failed: CircleAlert,
  missing: CircleAlert,
} as const

export function NotOpen({
  kind = 'editors',
  line,
  why,
  quiet = false,
  children,
}: {
  kind?: keyof typeof WHY_ICONS
  line: string
  why?: string
  quiet?: boolean
  children?: ReactNode
}) {
  const { t } = useTranslation('editor')
  const detail =
    why ??
    (kind === 'opening' || kind === 'offline' || kind === 'failed'
      ? t(`original.${kind}Why`)
      : undefined)
  return (
    <Said
      icon={WHY_ICONS[kind]}
      title={line}
      {...(detail ? { description: detail } : {})}
      action={children}
      primary={!quiet}
      quiet={quiet}
      busy={kind === 'opening'}
    />
  )
}
