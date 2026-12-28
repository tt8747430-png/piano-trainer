import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { GROUP_NAME_MAX, type LearnerGroup } from '@/shared/api/groups'
import { useGroups } from '@/shared/lib/groups'
import { NameDialog } from '@piano/ui'

export function NewGroupSheet({
  open,
  onOpenChange,
  onMade,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onMade: (group: LearnerGroup) => void
}) {
  return <NewGroupForm key={String(open)} open={open} onOpenChange={onOpenChange} onMade={onMade} />
}

function NewGroupForm({
  open,
  onOpenChange,
  onMade,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onMade: (group: LearnerGroup) => void
}) {
  const { t } = useTranslation('songs')
  const port = useGroups()
  const [name, setName] = useState('')
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)
  const create = async () => {
    setBusy(true)
    const made = await port.create(name.trim())
    setBusy(false)
    if (made.ok) onMade(made.value)
    else setProblem(t(made.reason === 'offline' ? 'groups.offline' : 'groups.failed'))
  }
  return (
    <NameDialog
      open={open}
      onOpenChange={onOpenChange}
      title={t('groups.new')}
      nameLabel={t('groups.name')}
      name={name}
      onName={setName}
      maxLength={GROUP_NAME_MAX}
      placeholder={t('groups.namePlaceholder')}
      submitLabel={t('groups.create')}
      busy={busy}
      error={problem}
      onSubmit={() => void create()}
    />
  )
}
