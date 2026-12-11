import { Settings } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { RoundButton, Sheet, SheetContent } from '@/shared/ui'

export function GearButton({
  title,
  open,
  onOpen,
}: {
  title: string
  open: boolean
  onOpen: () => void
}) {
  return (
    <RoundButton
      label={title}
      icon={Settings}
      aria-haspopup="dialog"
      aria-expanded={open}
      onClick={onOpen}
    />
  )
}

export function SettingsGear({ title, children }: { title: string; children: ReactNode }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <GearButton title={title} open={open} onOpen={() => setOpen(true)} />
      <Sheet hung="header" open={open} onOpenChange={setOpen}>
        <SheetContent title={title}>{children}</SheetContent>
      </Sheet>
    </>
  )
}
