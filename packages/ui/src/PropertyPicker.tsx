import { useState, type ComponentProps, type ReactElement, type ReactNode } from 'react'
import { useHeldWhile } from './lib/use-held-while'
import { useMediaQuery, LAPTOP } from './lib/use-media-query'
import { PanelPopover } from './PanelPopover'
import { Row } from './Row'
import { Sheet, SheetContent } from './Sheet'

export interface PickerTools {
  readonly close: () => void
  readonly keepOnLeave: (keep: () => void) => void
  readonly field: (node: HTMLInputElement | HTMLTextAreaElement | null) => void
}

const DROPS = new Set(['escape-key', 'close-press'])

function createUnsaved() {
  let keep: (() => void) | null = null
  return {
    set: (next: (() => void) | null) => {
      keep = next
    },
    keep: () => keep?.(),
  }
}

type Trigger = (props: ComponentProps<'button'>) => ReactElement

export function PropertyPicker({
  title,
  trigger,
  children,
}: {
  title: string
  trigger: Trigger
  children: (tools: PickerTools) => ReactNode
}) {
  const [open, setOpen] = useState(false)
  const laptop = useHeldWhile(open, useMediaQuery(LAPTOP))
  const [unsaved] = useState(createUnsaved)
  const [field, setField] = useState<HTMLInputElement | HTMLTextAreaElement | null>(null)
  const tools: PickerTools = {
    close: () => setOpen(false),
    keepOnLeave: unsaved.set,
    field: setField,
  }
  const change = (next: boolean, _event: Event, reason = '') => {
    if (!next && !DROPS.has(reason)) unsaved.keep()
    unsaved.set(null)
    setOpen(next)
  }
  const focus = () => field ?? true
  if (laptop)
    return (
      <PanelPopover
        title={title}
        open={open}
        onOpenChange={change}
        trigger={(props) => trigger(props)}
        align="end"
        initialFocus={focus}
        className="w-[min(24rem,calc(100vw-2rem))] text-base"
      >
        {open ? children(tools) : null}
      </PanelPopover>
    )
  return (
    <>
      {trigger({ onClick: () => setOpen(true), 'aria-haspopup': 'dialog' })}
      <Sheet open={open} onOpenChange={change}>
        <SheetContent title={title} initialFocus={focus}>
          {open ? children(tools) : null}
        </SheetContent>
      </Sheet>
    </>
  )
}

export function PropertyPickerRow({
  title,
  value,
  empty,
  children,
}: {
  title: string
  value: string
  empty: string
  children: (tools: PickerTools) => ReactNode
}) {
  return (
    <PropertyPicker
      title={title}
      trigger={(props) => <Row opens trigger={props} title={title} value={value || empty} />}
    >
      {children}
    </PropertyPicker>
  )
}
