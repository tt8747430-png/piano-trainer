import type { ReactNode } from 'react'
import { InfoTip } from './InfoTip'
import { lastWord } from './last-word'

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
  children,
}: {
  label: string
  description?: string | undefined
  info?: ReactNode
  layout?: keyof typeof LAYOUT
  setting?: string
  children: ReactNode
}) {
  const { head, last } = lastWord(label)
  const tip =
    info && description ? (
      <>
        <p>{description}</p>
        <p className="mt-2">{info}</p>
      </>
    ) : (
      (info ?? description)
    )
  return (
    <div data-slot="setting-field" data-setting={setting} className={LAYOUT[layout]}>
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
