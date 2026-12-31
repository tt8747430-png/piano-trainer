import { Radio } from '@base-ui/react/radio'
import { RadioGroup } from '@base-ui/react/radio-group'
import { cn } from '@piano/ui/lib'

const SCREEN_RING =
  'ring-1 ring-border transition-shadow duration-quick ease-out group-data-checked/screen:ring-2 group-data-checked/screen:ring-chosen-edge'

const SCREEN = {
  system: 'bg-linear-135 from-(--p-ink-0) from-50% to-(--p-ink-950) to-50%',
  light: 'bg-(--p-ink-0)',
  dark: 'bg-(--p-ink-950)',
} as const

const CARD = {
  system:
    'bg-linear-135 from-(--p-ink-0) from-50% to-(--p-ink-800) to-50% ring-1 ring-inset ring-(--p-ink-300)',
  light: 'bg-(--p-ink-0) ring-1 ring-inset ring-(--p-ink-300)',
  dark: 'bg-(--p-ink-800)',
} as const

type Theme = keyof typeof SCREEN

export function AppearanceChoice({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: Theme
  options: readonly { value: Theme; label: string }[]
  onChange: (value: Theme) => void
}) {
  return (
    <RadioGroup
      aria-label={label}
      value={value}
      onValueChange={(next) => {
        const option = options.find((each) => each.value === next)
        if (option && option.value !== value) onChange(option.value)
      }}
      className="-m-1 grid grid-cols-3 gap-1 lg:gap-2"
    >
      {options.map((option) => (
        <Radio.Root
          key={option.value}
          value={option.value}
          aria-label={option.label}
          className="group/screen flex min-w-0 cursor-pointer reacts flex-col items-center gap-2 rounded-window p-1 text-center font-semibold select-none text-sm"
        >
          <span
            aria-hidden
            className={cn(
              'flex flex-col overflow-hidden forced-color-adjust-none',
              'aspect-[0.72] w-full rounded-card landscape-phone:aspect-[1.45] lg:aspect-[1.45]',
              SCREEN_RING,
              SCREEN[option.value],
            )}
          >
            <span className="w-1/2 rounded-full bg-(--p-ink-300) mx-2.5 mt-3 h-2" />
            <span className={cn('flex-1 mx-2.5 mt-2 rounded-control', CARD[option.value])} />
            <span className="rounded-full bg-(--p-blue-500) mx-2.5 mt-2 mb-2.5 h-3.5" />
          </span>
          <span className="text-pretty large-text:text-[4vw]">{option.label}</span>
        </Radio.Root>
      ))}
    </RadioGroup>
  )
}
