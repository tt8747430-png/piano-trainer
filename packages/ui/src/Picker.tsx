import { ChevronsUpDown } from 'lucide-react'
import { use, useId, useState, type ReactElement, type ReactNode } from 'react'
import { ButtonPlaceContext, inBar } from './button-place'
import { useHeldWhile } from './lib/use-held-while'
import { cn } from './lib/cn'
import { WHY_OFF_HOOK } from './lib/dom-hooks'
import { elementIn } from './lib/elements'
import { useMediaQuery } from './lib/use-media-query'
import { Listbox } from './Listbox'
import { optionName, optionsIn, type Option, type OptionSet, type OptionValue } from './option'
import { alignBy, CENTRED_WIDTH } from './popover-align'
import { Popover, PopoverContent, PopoverTrigger } from './primitives/popover'
import { Sheet } from './Sheet'
import { dataHook } from './lib/data-hook'

const PICKER_START_HOOK = dataHook('picker-start')
type PickerStart = ReturnType<typeof PICKER_START_HOOK.on>

const SHEET_WIDTH = '(max-width: 29.99rem)'

type PickerLook = 'field' | 'bare' | 'quiet' | 'title'

interface PickerPanel {
  close(): void
  start: PickerStart
}

interface PickerFrame {
  readonly label: string
  readonly align?: 'start' | 'end'
}

interface GivenTrigger {
  readonly trigger: ReactElement
  readonly look?: undefined
  readonly reason?: undefined
  readonly className?: undefined
  readonly face?: undefined
}

interface OwnTrigger {
  readonly trigger?: undefined
  readonly look?: PickerLook
  readonly reason?: string | undefined
  readonly className?: string
}

type PanelPicker = {
  readonly children: (panel: PickerPanel) => ReactNode
  readonly multiple?: undefined
  readonly value?: undefined
  readonly onChange?: undefined
  readonly options?: undefined
  readonly groups?: undefined
} & (GivenTrigger | (OwnTrigger & { readonly face: string }))

type OnePicker<V extends OptionValue> = OptionSet<V> & {
  readonly children?: undefined
  readonly multiple?: false
  readonly value: V
  readonly onChange: (value: V) => void
} & (GivenTrigger | (OwnTrigger & { readonly face?: ReactNode }))

type ManyPicker<V extends OptionValue> = OptionSet<V> & {
  readonly children?: undefined
  readonly multiple: true
  readonly value: readonly V[]
  readonly onChange: (value: V[]) => void
} & (GivenTrigger | (OwnTrigger & { readonly face?: undefined }))

type PickerProps<V extends OptionValue> = PickerFrame & (PanelPicker | OnePicker<V> | ManyPicker<V>)

const TRIGGER: Record<PickerLook, string> = {
  field:
    'large-text:flex-wrap large-text:gap-y-0 rounded-control border border-input bg-card px-3 text-base reacts data-popup-open:reacts-not data-popup-open:border-primary data-popup-open:inset-ring data-popup-open:inset-ring-primary',
  bare: 'rounded-control border border-input bg-card px-3 text-base reacts data-popup-open:reacts-not data-popup-open:border-primary data-popup-open:inset-ring data-popup-open:inset-ring-primary',
  quiet:
    'large-text:button-wraps h-10 gap-1 rounded-control ps-3 pe-2 text-sm reacts pointer-coarse:h-11',
  title:
    'h-auto min-h-12 max-w-full gap-2 rounded-card bg-muted pt-1 pe-2 pb-3 ps-3 text-5xl large-text:text-[14vw] font-semibold whitespace-normal reacts [&>span]:flex [&>span]:min-w-0 [&>span]:items-center [&>span]:text-left [&>span]:text-balance [&>span]:font-semibold',
}

const FACE = {
  whole: { button: 'button-wraps', value: 'overflow-visible text-left whitespace-normal' },
  inBar: {
    button: 'narrow-phone:button-wraps h-11',
    value: 'narrow-phone:overflow-visible narrow-phone:text-left narrow-phone:whitespace-normal',
  },
} as const

const VALUE: Record<PickerLook, string> = {
  field: 'font-semibold',
  bare: 'font-semibold',
  quiet: 'text-end font-normal large-text:text-left large-text:whitespace-normal',
  title: 'font-semibold',
}

function TitleChevrons() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 12 18"
      width={10}
      height={15}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="shrink-0 self-center text-foreground opacity-55"
    >
      <path d="m2.5 6.5 3.5-3.5 3.5 3.5M2.5 11.5l3.5 3.5 3.5-3.5" />
    </svg>
  )
}

function Shell({
  label,
  look = 'field',
  trigger: ownTrigger,
  reason,
  align,
  className,
  face: value,
  spoken,
  longest,
  children,
}: PickerFrame & {
  look?: PickerLook | undefined
  trigger?: ReactElement | undefined
  reason?: string | undefined
  className?: string | undefined
  face: ReactNode
  spoken: string
  longest?: string
  children: (panel: PickerPanel) => ReactNode
}) {
  const [open, setOpen] = useState(false)
  const [hangs, setHangs] = useState<ReturnType<typeof alignBy>>('start')
  const id = useId()
  const off = reason !== undefined
  if (off && open) setOpen(false)
  const change = (next: boolean) => setOpen(next && !off)
  const sheet = useHeldWhile(open, useMediaQuery(SHEET_WIDTH))
  const focus = () => {
    const start = elementIn(document, PICKER_START_HOOK.is(id), HTMLElement)
    return (
      (start?.hasAttribute('tabindex') ? start : elementIn(start, '[tabindex="0"]', HTMLElement)) ??
      true
    )
  }
  const panel = { close: () => setOpen(false), start: PICKER_START_HOOK.on(id) }
  const place = use(ButtonPlaceContext)
  const shown = look === 'field'
  const framed = look === 'field' || look === 'bare' ? FACE[inBar(place) ? 'inBar' : 'whole'] : null
  const name = shown ? `${label}: ${spoken}` : `${spoken}, ${label}`
  const face = (
    <>
      {shown ? (
        <span
          aria-hidden
          className="text-start whitespace-nowrap text-muted-foreground narrow-phone:whitespace-normal large-text:basis-full"
        >
          {label}
        </span>
      ) : null}
      <span
        aria-hidden
        className={cn(
          'min-w-0 -mb-[0.2em] truncate pb-[0.2em] text-start',
          VALUE[look],
          framed?.value,
          look === 'quiet' && inBar(place) && 'text-start',
        )}
      >
        {value}
        {longest !== undefined && look !== 'title' && !sheet ? (
          <span
            data-slot="picker-room"
            className={cn(
              'block h-0 overflow-hidden pe-4 text-base whitespace-normal',
              look === 'quiet' && 'pe-6',
            )}
          >
            {longest}
          </span>
        ) : null}
      </span>
      {look === 'title' ? (
        <TitleChevrons />
      ) : (
        <ChevronsUpDown
          aria-hidden
          className={cn(
            'ms-auto size-4 shrink-0 text-muted-foreground',
            look === 'quiet' && 'text-foreground opacity-55',
          )}
        />
      )}
      <span className="sr-only">{name}</span>
      {off ? (
        <span id={`${id}-why`} hidden>
          {reason}
        </span>
      ) : null}
    </>
  )
  const trigger = ownTrigger ?? (
    <button
      type="button"
      aria-haspopup="dialog"
      data-picker={look}
      {...(off ? { 'aria-disabled': true, 'aria-describedby': `${id}-why`, title: reason } : {})}
      {...WHY_OFF_HOOK.when(off)}
      className={cn(
        'relative inline-flex min-w-0 max-w-full items-center gap-2 whitespace-nowrap transition-colors duration-quick hover:duration-0 ease-out select-none aria-disabled:cursor-not-allowed aria-disabled:opacity-50',
        TRIGGER[look],
        framed?.button,
        look === 'quiet' && place === 'row' && '-my-1.5',
        look === 'bare' && inBar(place) && 'h-10 text-sm pointer-coarse:h-11',
        className,
      )}
    >
      {face}
    </button>
  )
  if (sheet) {
    return (
      <Sheet open={open} onOpenChange={change} title={label} button={trigger} initialFocus={focus}>
        {open ? children(panel) : null}
      </Sheet>
    )
  }
  return (
    <Popover
      open={open}
      onOpenChange={(next, { trigger: from }) => {
        if (next && from) setHangs(alignBy(from, CENTRED_WIDTH))
        change(next)
      }}
    >
      <PopoverTrigger render={trigger} />
      <PopoverContent
        aria-label={label}
        align={align ?? (longest === undefined ? hangs : 'start')}
        list={longest !== undefined}
        initialFocus={focus}
        className={
          longest === undefined
            ? 'w-auto p-3'
            : 'max-h-[min(28rem,var(--available-height))] w-max max-w-[min(24rem,var(--available-width))] min-w-[max(8rem,var(--anchor-width))] p-1'
        }
      >
        {children(panel)}
      </PopoverContent>
    </Popover>
  )
}

const longestOf = <V extends OptionValue>(options: readonly Option<V>[]) =>
  options.reduce((longest, { label }) => (label.length > longest.length ? label : longest), '')

const listOf = <V extends OptionValue>({ groups, options }: OptionSet<V>): OptionSet<V> =>
  groups ? { groups } : { options }

export function Picker<V extends OptionValue>(props: PickerProps<V>) {
  if (props.children) return <Shell {...props} face={props.face ?? ''} spoken={props.face ?? ''} />
  const all = optionsIn(props)
  if (props.multiple) {
    const { label, value, onChange } = props
    const said = all
      .filter((option) => value.includes(option.value))
      .map((option) => option.short ?? option.label)
      .join(', ')
    return (
      <Shell {...props} longest="" face={said} spoken={said}>
        {({ start }) => (
          <div {...start}>
            <Listbox multiple label={label} value={value} onChange={onChange} {...listOf(props)} />
          </div>
        )}
      </Shell>
    )
  }
  const { label, value, onChange, face } = props
  const current = all.find((option) => option.value === value)
  const words = current?.label ?? String(value)
  return (
    <Shell
      {...props}
      longest={longestOf(all)}
      face={face ?? words}
      spoken={(current && optionName(current)) ?? words}
    >
      {({ close, start }) => (
        <div {...start}>
          <Listbox
            label={label}
            value={value}
            onChange={(next) => {
              close()
              if (next !== value) onChange(next)
            }}
            {...listOf(props)}
          />
        </div>
      )}
    </Shell>
  )
}
