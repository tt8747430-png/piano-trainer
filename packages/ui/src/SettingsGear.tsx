import { Settings } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { RoundButton } from './RoundButton'
import { Sheet, SheetContent } from './Sheet'

export function GearButton({
  title,
  open,
  onToggle,
}: {
  title: string
  open: boolean
  onToggle: () => void
}) {
  return (
    <RoundButton
      label={title}
      icon={Settings}
      aria-haspopup="dialog"
      aria-expanded={open}
      onClick={onToggle}
    />
  )
}

export function SettingsGear({ title, children }: { title: string; children: ReactNode }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <GearButton title={title} open={open} onToggle={() => setOpen(!open)} />
      <Sheet beside open={open} onOpenChange={setOpen}>
        <SheetContent title={title}>{children}</SheetContent>
      </Sheet>
    </>
  )
}
