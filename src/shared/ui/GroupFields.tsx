import { useId, type ComponentProps, type ReactNode } from 'react'
import { cn } from '@/shared/lib'
import { InfoTip } from './InfoTip'
import { Listbox } from './Listbox'
import type { OptionValue } from './option'
import { Segmented } from './Segmented'

export function GroupField({
  label,
  setting,
  className,
  info,
  children,
}: {
  label?: string
  setting?: string
  className?: string
  info?: ReactNode
  children: ReactNode
}) {
  return (
    <div data-setting={setting} className={cn('flex flex-col gap-2 py-3 ps-4 pe-3', className)}>
      {label ? (
        <span className="flex min-w-0 items-center gap-1.5">
          <span aria-hidden className="text-base leading-natural">
            {label}
          </span>
          {label && info ? <InfoTip name={label}>{info}</InfoTip> : null}
        </span>
      ) : null}
      {children}
    </div>
  )
}

export function GroupSegmented<V extends OptionValue>({
  setting,
  ...props
}: ComponentProps<typeof Segmented<V>> & { setting?: string }) {
  return (
    <GroupField label={props.label} setting={setting}>
      <Segmented {...props} />
    </GroupField>
  )
}

export function ChoiceList<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: T
  options: readonly { readonly value: T; readonly label: string }[]
  onChange: (value: T) => void
}) {
  return (
    <Listbox
      label={label}
      className="overflow-hidden rounded-control bg-card *:rows-line"
      optionClassName="min-h-12 px-4 text-base"
      groups={[
        {
          options: options.map((option) => ({
            key: option.value,
            content: option.label,
            selected: option.value === value,
            onChoose: () => onChange(option.value),
          })),
        },
      ]}
    />
  )
}

export function GroupChips({ label, children }: { label: string; children: ReactNode }) {
  return (
    <section aria-label={label} className="flex flex-col gap-2 px-4 py-3">
      <h3 className="caps">{label}</h3>
      <div className="flex flex-wrap gap-2 *:relative *:flex *:h-8 *:items-center *:rounded-pill *:bg-muted *:px-3 *:text-subhead *:font-semibold">
        {children}
      </div>
    </section>
  )
}

export function PanelField({ label, children }: { label: string; children: ReactNode }) {
  const id = useId()
  return (
    <div role="group" aria-labelledby={id} className="flex flex-col gap-2">
      <h4 id={id} className="caps">
        {label}
      </h4>
      {children}
    </div>
  )
}
