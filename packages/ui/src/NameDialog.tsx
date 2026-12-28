import { useId, type ReactNode } from 'react'
import { AdaptiveDialog } from './AdaptiveDialog'
import type { ButtonIcon } from './Button'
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
  icon,
  optional = false,
  ready = true,
  busy = false,
  error,
  onSubmit,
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
  icon?: ButtonIcon
  optional?: boolean
  ready?: boolean
  busy?: boolean
  error?: string | null
  onSubmit: () => void
  children?: ReactNode
}) {
  const nameId = useId()
  return (
    <AdaptiveDialog
      open={open}
      onOpenChange={onOpenChange}
      title={title}
      submit={{
        label: submitLabel,
        onSubmit,
        icon,
        disabled: (!optional && name.trim() === '') || !ready,
        busy,
        error,
      }}
    >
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
      {children}
    </AdaptiveDialog>
  )
}
