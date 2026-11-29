import { useId, type ReactNode } from 'react'
import { NameField } from './NameField'
import { Button } from './primitives/button'
import { Problem } from './Problem'
import { MakeSheet } from './MakeSheet'

/**
 * A part of a New sheet (Flat's new score): its name and a line of what it sets, over its choice, on a
 * soft card.
 */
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

/**
 * Making anything new, one way across the app (round 25, after Flat's new score and Noji's): a
 * `MakeSheet` (the phone's bottom sheet, a laptop's centred dialog, as every form) titled for what is made; its name first, focused, above the phone's keyboard; its few properties as
 * parts (`children`); one Create closing the form, named for the act, greyed until there is a name, saying
 * so while it makes it and why it was not made.
 */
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
  /** The foot's button: "Create song", "Create course" … */
  createLabel: string
  creatingLabel?: string
  creating?: boolean
  /** Why it was not made, said under the button. */
  failed?: string | null
  onCreate: () => void
  /** A line under the name: what can be changed later. */
  hint?: string
  /** A picture before the button's name (Record's microphone). */
  createIcon?: ReactNode
  /** What it makes, chosen before its name (New's Lesson | Course). */
  lead?: ReactNode
  /** Its properties, each a `SheetPart`. */
  children?: ReactNode
}) {
  const named = name.trim() !== ''
  const nameId = useId()
  return (
    <MakeSheet
      open={open}
      onOpenChange={onOpenChange}
      title={title}
      // Its name first, focused as it opens: the phone's keyboard comes up under it.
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
          // A name filled for the learner (Save as's, Rename's) is selected as it takes focus, so typing
          // replaces it, as Finder's and macOS Save's (the board's NAMEFIELD `selAll`).
          onFocus={(event) => event.currentTarget.select()}
        />
        {hint ? <p className="-mt-2 text-sm text-muted-foreground">{hint}</p> : null}
        {children}
        {/* Create closes the form, 16 under its last part, held at the sheet's foot while a long form
            scrolls under it (the board's NEWNAME and New song: no hairline, the paper's 6 round it). */}
        <div className="sticky bottom-0 flex flex-col gap-2">
          <Button
            type="submit"
            size="lg"
            disabled={!named || creating}
            className="rounded-full font-bold shadow-[0_0_0_6px_var(--color-background)]"
          >
            {createIcon}
            {creating && creatingLabel ? creatingLabel : createLabel}
          </Button>
          {failed ? <Problem>{failed}</Problem> : null}
        </div>
      </form>
    </MakeSheet>
  )
}
