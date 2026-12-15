import { useState, type ComponentProps, type ReactElement, type ReactNode } from 'react'
import { useMediaQuery, LAPTOP } from '@/shared/lib'
import { PanelPopover, RowButton, Sheet, SheetContent } from '@/shared/ui'

export interface PickerTools {
  readonly close: () => void
  readonly field: (node: HTMLInputElement | HTMLTextAreaElement | null) => void
}

type Trigger = (props: ComponentProps<'button'>) => ReactElement

export function Picker({
  title,
  trigger,
  children,
}: {
  title: string
  trigger: Trigger
  children: (tools: PickerTools) => ReactNode
}) {
  const laptop = useMediaQuery(LAPTOP)
  const [open, setOpen] = useState(false)
  const [field, setField] = useState<HTMLInputElement | HTMLTextAreaElement | null>(null)
  const tools: PickerTools = { close: () => setOpen(false), field: setField }
  const focus = () => field ?? true
  if (laptop)
    return (
      <PanelPopover
        title={title}
        open={open}
        onOpenChange={setOpen}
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
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent title={title} initialFocus={focus}>
          {open ? children(tools) : null}
        </SheetContent>
      </Sheet>
    </>
  )
}

export function PropertyRow({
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
    <Picker
      title={title}
      trigger={(props) => <RowButton opens trigger={props} title={title} value={value || empty} />}
    >
      {children}
    </Picker>
  )
}
