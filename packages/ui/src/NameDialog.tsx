import { useId, type ReactNode } from 'react'
import { AdaptiveDialog } from './AdaptiveDialog'
import { TextField } from './TextField'

export function NameDialog({
  open,
  onOpenChange,
  title,
  nameLabel,
  name,
  onName,
  maxLength,
  placeholder,
  submitLabel,
  busyLabel,
  icon,
  ready = true,
  busy = false,
  error,
  onSubmit,
  hint,
  lead,
  children,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  nameLabel: string
  name: string
  onName: (name: string) => void
  maxLength?: number
  placeholder?: string
  submitLabel: string
  busyLabel?: string
  icon?: ReactNode
  ready?: boolean
  busy?: boolean
  error?: string | null
  onSubmit: () => void
  hint?: string
  lead?: ReactNode
  children?: ReactNode
}) {
  const nameId = useId()
  return (
    <AdaptiveDialog
      open={open}
      onOpenChange={onOpenChange}
      title={title}
      initialFocus={() => document.getElementById(nameId) ?? true}
      submit={{
        label: busy && busyLabel ? busyLabel : submitLabel,
        onSubmit,
        icon,
        disabled: name.trim() === '' || !ready,
        busy,
        error,
      }}
    >
      {lead}
      <TextField
        holds="name"
        id={nameId}
        label={nameLabel}
        value={name}
        maxLength={maxLength}
        placeholder={placeholder}
        onChange={onName}
        onFocus={(event) => event.currentTarget.select()}
      />
      {hint ? <p className="-mt-2 text-sm text-muted-foreground">{hint}</p> : null}
      {children}
    </AdaptiveDialog>
  )
}
