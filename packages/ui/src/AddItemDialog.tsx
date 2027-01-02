import { useRender } from '@base-ui/react/use-render'
import type { LucideIcon } from 'lucide-react'
import { useState, type ReactElement } from 'react'
import { useTranslation } from 'react-i18next'
import { matchesQuery } from './lib/fold-text'
import { Group } from './Group'
import { Dialog } from './Dialog'
import { Field } from './Field'
import { Row } from './Row'
import { useAct, type Problem } from './use-act'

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

export interface Findable {
  readonly groups: readonly AddGroup[]
  readonly onPick: (key: string) => void
}

export function AddItemDialog({
  button,
  title,
  nameLabel,
  createLabel,
  maxLength,
  found,
  save,
}: {
  button: ReactElement
  title: string
  nameLabel?: string
  createLabel: string
  maxLength?: number | undefined
  found?: Findable
  save: (name: string) => Problem | Promise<Problem>
}) {
  const { t } = useTranslation('common')
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const typed = name.trim()
  const shut = () => {
    setOpen(false)
    setName('')
  }
  const { busy, problem, forget, run } = useAct(() => save(typed), shut)
  const leave = () => {
    shut()
    forget()
  }
  const groups = (found?.groups ?? []).flatMap((group) => {
    if (group.typed && typed === '') return []
    const items = group.items.filter((item) => matchesQuery([item.title], typed))
    return items.length > 0 ? [{ ...group, items }] : []
  })
  const opener = useRender({ render: button, props: { onClick: () => setOpen(true) } })
  return (
    <>
      {opener}
      <Dialog
        open={open}
        onOpenChange={(next) => (next ? undefined : leave())}
        title={title}
        submit={{
          label: createLabel,
          onSubmit: run,
          reason: typed === '' ? t('notYet.name') : undefined,
          busy,
          error: problem,
        }}
      >
        <Field
          holds="name"
          label={nameLabel ?? t('item.name')}
          value={name}
          maxLength={maxLength}
          onChange={(next) => {
            setName(next)
            forget()
          }}
        />
        {groups.map(({ title: heading, icon, items }) => (
          <Group list tag="h3" key={heading} title={heading}>
            {items.map((item) => (
              <li key={item.key}>
                <Row
                  icon={icon}
                  title={item.title}
                  detail={item.detail}
                  disabled={busy}
                  onClick={() => {
                    found?.onPick(item.key)
                    leave()
                  }}
                />
              </li>
            ))}
          </Group>
        ))}
      </Dialog>
    </>
  )
}
