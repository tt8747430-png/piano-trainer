import { useId, type ReactNode } from 'react'
import { cn } from '@/shared/lib'
import { InfoTip } from './InfoTip'
import { lastWord } from './last-word'
import { Switch } from './primitives/switch'

export function SwitchRow({
  icon,
  label,
  description,
  info,
  checked,
  disabled = false,
  reason,
  onCheckedChange,
  className,
  setting,
}: {
  icon?: ReactNode
  label: string
  description?: string | undefined
  info?: ReactNode
  checked: boolean
  disabled?: boolean
  reason?: string | undefined
  onCheckedChange: (on: boolean) => void
  className?: string
  setting?: string
}) {
  const id = useId()
  const { head, last } = lastWord(label)
  const headId = `${id}-head`
  const lastId = `${id}-last`
  const why = disabled ? reason : undefined
  const tip =
    info && description ? (
      <>
        <p>{description}</p>
        <p className="mt-2">{info}</p>
      </>
    ) : (
      (info ?? description)
    )
  const whyId = `${id}-why`
  const descriptionId = `${id}-description`
  const describedBy = [description ? descriptionId : null, why ? whyId : null]
    .filter((each) => each !== null)
    .join(' ')
  return (
    <div
      data-slot="switch-row"
      data-setting={setting}
      title={why}
      className={cn(
        'relative isolate flex min-h-12 items-center justify-between gap-3 py-1.5 text-base',
        className,
      )}
    >
      {icon ? (
        <span
          aria-hidden
          className="grid min-h-9 min-w-9 shrink-0 place-items-center rounded-control bg-muted text-muted-foreground [&_svg]:size-5"
        >
          {icon}
        </span>
      ) : null}
      <label
        htmlFor={id}
        className={cn(
          "min-w-0 flex-1 after:absolute after:inset-0 after:content-['']",
          disabled && 'text-muted-foreground',
        )}
      >
        {head ? <span id={headId}>{head} </span> : null}
        <span className="whitespace-nowrap">
          <span id={lastId}>{last}</span>
          {tip ? (
            <InfoTip name={label} className="z-10 ms-1.5 align-middle">
              {tip}
            </InfoTip>
          ) : null}
        </span>
        {description ? (
          <span id={descriptionId} className="sr-only">
            {description}
          </span>
        ) : null}
        {why ? (
          <span id={whyId} className="sr-only">
            {why}
          </span>
        ) : null}
      </label>
      <Switch
        id={id}
        aria-labelledby={head ? `${headId} ${lastId}` : lastId}
        aria-describedby={describedBy || undefined}
        checked={checked}
        disabled={disabled}
        onCheckedChange={onCheckedChange}
      />
    </div>
  )
}
