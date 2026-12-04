import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'
import { createContext, use, type ComponentProps, type ReactNode } from 'react'
import { cn } from '@/shared/lib'
import { InfoTip } from './InfoTip'
import { Listbox } from './Listbox'
import { OpensMark } from './NavMarks'
import { ROW_ROOM } from './row-class'
import type { OptionValue } from './option'
import { Segmented } from './Segmented'
import { SwitchRow } from './SwitchRow'

const ROW = `${ROW_ROOM} w-full text-base`

const BAND_ROW = 'flex min-h-11 w-full items-center gap-3 ps-3 pe-1 text-[0.9375rem]'

const Surface = createContext<'fill' | 'sheet' | 'band'>('fill')

const ROW_PRESS =
  'text-left transition-colors hover:bg-foreground/[0.04] focus-visible:-outline-offset-3'

export function GroupRows({
  label,
  surface = 'fill',
  className,
  children,
}: {
  label?: string
  surface?: 'fill' | 'sheet' | 'band'
  className?: string
  children: ReactNode
}) {
  return (
    <div
      role="group"
      aria-label={label}
      data-slot="settings-card"
      className={cn(
        'flex flex-col rows-line overflow-hidden',
        surface === 'band'
          ? '-mx-3 overflow-visible'
          : surface === 'sheet'
            ? 'card'
            : 'rounded-control bg-muted',
        className,
      )}
    >
      <Surface value={surface}>{children}</Surface>
    </div>
  )
}

export function GroupSwitch(props: Omit<ComponentProps<typeof SwitchRow>, 'className' | 'icon'>) {
  return <SwitchRow {...props} className={use(Surface) === 'band' ? BAND_ROW : ROW} />
}

export function GroupRow({
  label,
  setting,
  children,
}: {
  label: ReactNode
  setting?: string
  children: ReactNode
}) {
  return (
    <div data-setting={setting} className={use(Surface) === 'band' ? BAND_ROW : ROW}>
      <span className="min-w-0 flex-1">{label}</span>
      {children}
    </div>
  )
}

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
          <span aria-hidden className="text-base leading-[normal]">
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

export function GroupLink({
  label,
  value,
  mark,
  setting,
  className,
  render,
  ...button
}: {
  label: string
  value?: string | undefined
  mark?: ReactNode
  setting?: string
  render?: useRender.RenderProp
} & Omit<ComponentProps<'button'>, 'value' | 'children'>) {
  return useRender({
    defaultTagName: 'button',
    render: render ?? <button type="button" aria-haspopup="dialog" data-setting={setting} />,
    props: mergeProps<'button'>(
      {
        ...button,
        className: cn(ROW, ROW_PRESS, 'text-foreground no-underline', className),
      },
      {
        children: (
          <>
            <span className="shrink-0">{label}</span>
            {mark ? (
              <span className="flex min-w-0 flex-1 items-center justify-end gap-3 text-muted-foreground">
                {mark}
                <span className="truncate">{value}</span>
              </span>
            ) : (
              <span className="min-w-0 flex-1 truncate text-end text-muted-foreground">
                {value}
              </span>
            )}
            <OpensMark />
          </>
        ),
      },
    ),
  })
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

const ACTION_TONE = {
  link: 'text-link',
  ink: 'text-foreground',
  destructive: 'text-destructive',
} as const

export function GroupAction({
  label,
  onClick,
  tone = 'link',
  disabled = false,
}: {
  label: string
  onClick: () => void
  tone?: keyof typeof ACTION_TONE
  disabled?: boolean
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={cn(
        ROW,
        ROW_PRESS,
        'disabled:pointer-events-none disabled:opacity-50',
        ACTION_TONE[tone],
      )}
    >
      {label}
    </button>
  )
}

export function GroupChips({ label, children }: { label: string; children: ReactNode }) {
  return (
    <section aria-label={label} className="flex flex-col gap-2 px-4 py-3">
      <h3 className="font-sans text-sm font-normal text-muted-foreground">{label}</h3>
      <div className="flex flex-wrap gap-2 *:relative *:flex *:h-8 *:items-center *:rounded-pill *:bg-muted *:px-3 *:text-subhead *:font-semibold">
        {children}
      </div>
    </section>
  )
}
