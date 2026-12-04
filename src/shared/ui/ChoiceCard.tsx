import { useId, type ReactNode } from 'react'
import { cn } from '@/shared/lib'
import { InfoTip } from './InfoTip'
import { RadioGroup, RadioGroupItem } from './primitives/radio-group'

export interface CardOption<V extends string> {
  readonly value: V
  readonly label: string
  readonly example?: string
}

export function ChoiceCard<V extends string>({
  title,
  description,
  setting,
  info,
  options,
  value,
  onChange,
}: {
  title: string
  description?: string | undefined
  setting?: string
  info?: ReactNode
  options: readonly CardOption<V>[]
  value: V
  onChange: (value: V) => void
}) {
  const id = useId()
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
    <section data-setting={setting} className="card flex flex-col gap-3 px-5 py-4">
      <div className="flex items-center gap-1">
        <h2 id={id} className="font-sans text-base font-semibold">
          {title}
        </h2>
        {tip ? <InfoTip name={title}>{tip}</InfoTip> : null}
      </div>
      {description ? (
        <p id={`${id}-description`} className="sr-only">
          {description}
        </p>
      ) : null}
      <RadioGroup
        aria-labelledby={id}
        aria-describedby={description ? `${id}-description` : undefined}
        value={value}
        onValueChange={(next) => {
          const chosen = options.find((option) => option.value === next)
          if (chosen) onChange(chosen.value)
        }}
        className="gap-0"
      >
        {options.map((option) => {
          const optionId = `${id}-${option.value}`
          return (
            <label
              key={option.value}
              htmlFor={optionId}
              className="flex min-h-11 cursor-pointer items-center gap-3 py-1"
            >
              <RadioGroupItem
                id={optionId}
                value={option.value}
                className="relative before:absolute before:-inset-3.5 before:content-['']"
              />
              <span className="flex min-w-0 flex-col">
                <span className={cn('break-words')}>{option.label}</span>
                {option.example ? (
                  <span className="text-xs break-words text-muted-foreground">
                    {option.example}
                  </span>
                ) : null}
              </span>
            </label>
          )
        })}
      </RadioGroup>
    </section>
  )
}
