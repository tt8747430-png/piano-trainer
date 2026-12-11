import { useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useCreateProgression } from '@/features/edit-original'
import { NewSheet } from '@/shared/ui'

export function NewProgressionSheet({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const { t } = useTranslation('practice')
  const create = useCreateProgression()
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [creating, setCreating] = useState(false)
  const [failed, setFailed] = useState(false)
  const make = async () => {
    setCreating(true)
    setFailed(false)
    const made = await create(name)
    setCreating(false)
    if (!made.ok) return setFailed(true)
    onOpenChange(false)
    await navigate({
      to: '/practice/progressions/$progressionId/edit',
      params: { progressionId: made.value },
    })
  }
  return (
    <NewSheet
      open={open}
      onOpenChange={onOpenChange}
      title={t('progressions.edit.new')}
      nameLabel={t('progressions.edit.name')}
      name={name}
      onName={setName}
      createLabel={t('progressions.edit.create')}
      creatingLabel={t('progressions.edit.creating')}
      creating={creating}
      failed={failed ? t('progressions.edit.createFailed') : null}
      onCreate={() => void make()}
    />
  )
}
