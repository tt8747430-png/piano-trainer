import { Settings } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { IconButton } from './IconButton'
import { Sheet, SheetContent } from './Sheet'

export function SettingsButton({
  label,
  open,
  onClick,
  children,
}: {
  label: string
} & (
  | { children: ReactNode; open?: undefined; onClick?: undefined }
  | { children?: undefined; open?: boolean; onClick: () => void }
)) {
  const [own, setOwn] = useState(false)
  const button = (
    <IconButton
      label={label}
      icon={Settings}
      aria-haspopup="dialog"
      aria-expanded={children === undefined ? open : own}
      onClick={onClick ?? (() => setOwn(!own))}
    />
  )
  if (children === undefined) return button
  return (
    <>
      {button}
      <Sheet laptop="side" open={own} onOpenChange={setOwn}>
        <SheetContent title={label}>{children}</SheetContent>
      </Sheet>
    </>
  )
}
