import { Plus, type LucideIcon } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { matchesQuery } from './lib/fold-text'
import { Button } from './Button'
import { Group } from './Group'
import { Dialog } from './Dialog'
import { Field } from './Field'

interface Addable {
  readonly key: string
  readonly title: string
  readonly detail?: string | undefined
}

export interface AddGroup {
  readonly title: string
  readonly icon: LucideIcon
  readonly items: readonly Addable[]
  readonly typed?: boolean
}

export function AddItemButton({
  look = 'row',
  label,
  title,
  nameLabel,
  createLabel,
  failed: failedLine,
  found = [],
  onPick,
  onCreate,
}: {
  look?: 'row' | 'button'
  label: string
  title: string
  nameLabel?: string
  createLabel: string
  failed: string
  found?: readonly AddGroup[]
  onPick?: (key: string) => void
  onCreate: (name: string) => Promise<boolean>
}) {
  const { t } = useTranslation('learn')
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)
  const typed = name.trim()
  const groups = found.flatMap((group) => {
    if (group.typed && typed === '') return []
    const items = group.items.filter((item) => matchesQuery([item.title], typed))
    return items.length > 0 ? [{ ...group, items }] : []
  })
  const close = (next: boolean) => {
    setOpen(next)
    if (!next) {
      setName('')
      setFailed(false)
    }
  }
  const create = async () => {
    setBusy(true)
    setFailed(false)
    try {
      if (await onCreate(name.trim())) close(false)
      else setFailed(true)
    } finally {
      setBusy(false)
    }
  }
  return (
    <>
      {look === 'button' ? (
        <Button tone="outline" icon={Plus} onClick={() => setOpen(true)}>
          {label}
        </Button>
      ) : (
        <button
          type="button"
          className="flex min-h-11 w-full items-center gap-2 rounded-control text-left font-semibold text-link transition-colors duration-quick hover:duration-0 ease-out hover:bg-muted/60 focus-visible:-outline-offset-3"
          onClick={() => setOpen(true)}
        >
          <span aria-hidden className="grid size-11 shrink-0 place-items-center">
            <Plus className="size-5" strokeWidth={2.2} />
          </span>
          {label}
        </button>
      )}
      <Dialog
        open={open}
        onOpenChange={close}
        title={title}
        submit={{
          label: createLabel,
          onSubmit: () => void create(),
          disabled: name.trim() === '',
          busy: busy,
          error: failed ? failedLine : null,
        }}
      >
        <Field
          holds="name"
          label={nameLabel ?? t('edit.order.name')}
          value={name}
          onChange={setName}
        />
        {groups.map(({ title: heading, icon: Icon, items }) => (
          <Group surface="bare" tag="h3" key={heading} title={heading}>
            <ul className="flex flex-col">
              {items.map((item) => (
                <li key={item.key}>
                  <button
                    type="button"
                    className="flex min-h-11 w-full items-center gap-2 rounded-control px-2 py-1 text-left transition-colors duration-quick hover:duration-0 ease-out hover:bg-card"
                    onClick={() => {
                      onPick?.(item.key)
                      close(false)
                    }}
                  >
                    <Icon aria-hidden className="size-4 shrink-0 text-muted-foreground" />
                    <span className="flex min-w-0 flex-col">
                      {item.title}
                      {item.detail ? (
                        <span className="text-sm text-muted-foreground">{item.detail}</span>
                      ) : null}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </Group>
        ))}
      </Dialog>
    </>
  )
}
