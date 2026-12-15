import { Spinner } from './primitives/spinner'
import { useId, type ReactNode } from 'react'
import { NameField } from './NameField'
import { Button } from './primitives/button'
import { Problem } from './Problem'
import { MakeSheet } from './MakeSheet'

export function SheetPart({
  title,
  detail,
  children,
}: {
  title: string
  detail?: string
  children: ReactNode
}) {
  const id = useId()
  return (
    <section aria-labelledby={id} className="flex flex-col gap-3 rounded-control bg-muted/50 p-4">
      <div className="flex flex-col">
        <h3 id={id} className="font-sans font-semibold">
          {title}
        </h3>
        {detail ? <p className="text-sm text-muted-foreground">{detail}</p> : null}
      </div>
      {children}
    </section>
  )
}

export function NewSheet({
  open,
  onOpenChange,
  title,
  nameLabel,
  name,
  onName,
  maxLength,
  createLabel,
  creatingLabel,
  creating = false,
  failed,
  onCreate,
  hint,
  createIcon,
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
  createLabel: string
  creatingLabel?: string
  creating?: boolean
  failed?: string | null
  onCreate: () => void
  hint?: string
  createIcon?: ReactNode
  lead?: ReactNode
  children?: ReactNode
}) {
  const named = name.trim() !== ''
  const nameId = useId()
  return (
    <MakeSheet
      open={open}
      onOpenChange={onOpenChange}
      title={title}
      initialFocus={() => document.getElementById(nameId) ?? true}
    >
      <form
        className="flex flex-col gap-4"
        onSubmit={(event) => {
          event.preventDefault()
          if (named && !creating) onCreate()
        }}
      >
        {lead}
        <NameField
          id={nameId}
          label={nameLabel}
          value={name}
          maxLength={maxLength}
          onChange={(event) => onName(event.target.value)}
          onFocus={(event) => event.currentTarget.select()}
        />
        {hint ? <p className="-mt-2 text-sm text-muted-foreground">{hint}</p> : null}
        {children}
        <div className="sticky bottom-0 flex flex-col gap-2">
          <Button
            type="submit"
            size="lg"
            disabled={!named || creating}
            className="rounded-pill font-bold shadow-[0_0_0_6px_var(--color-background)]"
          >
            {creating ? <Spinner data-icon="inline-start" /> : createIcon}
            {creating && creatingLabel ? creatingLabel : createLabel}
          </Button>
          {failed ? <Problem>{failed}</Problem> : null}
        </div>
      </form>
    </MakeSheet>
  )
}
