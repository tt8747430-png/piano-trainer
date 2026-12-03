import type { ReactNode } from 'react'
import { GroupRows, SwitchRow } from '@/shared/ui'

/**
 * One part the music shows, on or off: a switch row in its group's card, as the Player's view sheets
 * draw Show (R43: an on or off is a switch row, never a chip). Greyed where it cannot change, its
 * `reason` its tooltip and a screen reader's description.
 */
export function PartRow({
  label,
  info,
  on,
  reason,
  onChange,
}: {
  label: string
  /** What it does, where its name alone does not say: the ⓘ after its name. */
  info?: ReactNode
  on: boolean
  reason?: string | undefined
  onChange: (on: boolean) => void
}) {
  return (
    <SwitchRow
      label={label}
      info={info}
      checked={on}
      disabled={reason !== undefined}
      reason={reason}
      onCheckedChange={onChange}
      className="min-h-11 border-b-0 px-3 text-[0.9375rem]"
    />
  )
}

/** A view's group of rows, one card as the board's View panel draws it (`_CARD`, its rows 44 at 15). */
export function PartRows({ children }: { children: ReactNode }) {
  return <GroupRows surface="sheet">{children}</GroupRows>
}
