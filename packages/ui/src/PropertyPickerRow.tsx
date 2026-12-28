import type { ReactNode } from 'react'
import { Row } from './Row'
import { Sheet, SheetContent, SheetTrigger } from './Sheet'

export function PropertyPickerRow({
  title,
  value,
  empty,
  children,
}: {
  title: string
  value: string
  empty: string
  children: ReactNode
}) {
  return (
    <Sheet laptop="popover" width="w-96" align="end">
      <SheetTrigger
        render={(props) => <Row opens trigger={props} title={title} value={value || empty} />}
      />
      <SheetContent title={title}>{children}</SheetContent>
    </Sheet>
  )
}
