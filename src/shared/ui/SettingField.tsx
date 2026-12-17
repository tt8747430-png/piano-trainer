import type { ReactNode } from 'react'
import { cn } from '@/shared/lib'
import { InfoTip } from './InfoTip'
import { lastWord } from './last-word'
import { useRowSurface } from './row-surface'
import { settingTip } from './setting-tip'

const LAYOUT = {
  under: 'flex flex-col gap-2',
  beside: 'flex flex-wrap items-center justify-between gap-x-3 gap-y-2',
} as const satisfies Record<string, string>

export function SettingField({
  label,
  description,
  info,
  layout = 'under',
  setting,
  className,
  children,
}: {
  label: string
  description?: string | undefined
  info?: ReactNode
  layout?: keyof typeof LAYOUT
  setting?: string
  className?: string
  children: ReactNode
}) {
  const { head, last } = lastWord(label)
  const tip = settingTip(description, info)
  const surface = useRowSurface()
  return (
    <div
      data-slot="setting-field"
      data-setting={setting}
      className={cn(
        LAYOUT[layout],
        surface !== 'page' && surface !== 'grid' && 'py-3 ps-4 pe-3',
        className,
      )}
    >
      <span className="flex min-w-0 flex-col">
        <span className="text-foreground">
          {head ? `${head} ` : null}
          <span className="whitespace-nowrap">
            {last}
            {tip ? (
              <InfoTip name={label} className="ms-1.5 align-middle">
                {tip}
              </InfoTip>
            ) : null}
          </span>
        </span>
      </span>
      {children}
    </div>
  )
}
