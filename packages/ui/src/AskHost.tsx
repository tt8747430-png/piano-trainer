import { useEffect, useState, useSyncExternalStore } from 'react'
import { confirmations, names } from './ask'
import { ConfirmDialog } from './ConfirmDialog'
import { NameDialog } from './NameDialog'

export function AskHost() {
  useEffect(() => {
    const leave = () => {
      confirmations.close()
      names.close()
    }
    window.addEventListener('popstate', leave)
    return () => window.removeEventListener('popstate', leave)
  }, [])
  return (
    <>
      <AskedToConfirm />
      <AskedName />
    </>
  )
}

function AskedToConfirm() {
  const asked = useSyncExternalStore(confirmations.subscribe, confirmations.current)
  if (!asked) return null
  const { answer, ...question } = asked.question
  return (
    <ConfirmDialog
      {...question}
      open={asked.open}
      onOpenChange={(open) => (open ? undefined : confirmations.close())}
      onConfirm={() => answer(true)}
    />
  )
}

function AskedName() {
  const asked = useSyncExternalStore(names.subscribe, names.current)
  return asked ? <NameQuestion key={asked.id} {...asked} /> : null
}

function NameQuestion({ id, open, question }: NonNullable<ReturnType<typeof names.current>>) {
  const { start = '', label, action, save, ...shown } = question
  const [name, setName] = useState(start)
  const [saving, setSaving] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)
  const submit = async () => {
    setSaving(true)
    setProblem(null)
    const said = await save(name.trim())
    setSaving(false)
    if (said !== null) return setProblem(said)
    if (names.current()?.id === id) names.close()
  }
  return (
    <NameDialog
      {...shown}
      open={open}
      onOpenChange={(next) => (next ? undefined : names.close())}
      nameLabel={label}
      name={name}
      onName={(next) => {
        setName(next)
        setProblem(null)
      }}
      submitLabel={action}
      busy={saving}
      error={problem}
      onSubmit={() => void submit()}
    />
  )
}
