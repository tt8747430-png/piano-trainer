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
  ready = true,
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
  ready?: boolean
  creating?: boolean
  failed?: string | null
  onCreate: () => void
  hint?: string
  createIcon?: ReactNode
  lead?: ReactNode
  children?: ReactNode
}) {
  const able = name.trim() !== '' && ready && !creating
  const nameId = useId()
  const formId = useId()
  return (
    <MakeSheet
      open={open}
      onOpenChange={onOpenChange}
      title={title}
      footer={
        <div className="flex flex-col gap-2">
          <Button
            type="submit"
            form={formId}
            size="lg"
            disabled={!able}
            className="rounded-control font-bold"
          >
            {creating ? <Spinner data-icon="inline-start" /> : createIcon}
            {creating && creatingLabel ? creatingLabel : createLabel}
          </Button>
          {failed ? <Problem>{failed}</Problem> : null}
        </div>
      }
      initialFocus={() => document.getElementById(nameId) ?? true}
    >
      <form
        id={formId}
        className="flex flex-col gap-4"
        onSubmit={(event) => {
          event.preventDefault()
          if (able) onCreate()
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
      </form>
    </MakeSheet>
  )
}
