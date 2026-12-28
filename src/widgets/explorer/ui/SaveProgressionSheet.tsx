import { ProgressionField } from '@piano/ui/music'
import { useLocale } from '@piano/ui/lib'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { PROGRESSION_NAME_MAX, useProgressionsRepository } from '@/entities/progression-library'
import { keyFromParam, keyParam, type ChurchMode, type KeyParam } from '@piano/music'
import { NameDialog, Group } from '@piano/ui'

export interface KeepStart {
  readonly name: string
  readonly line: string
  readonly key: KeyParam
  readonly mode?: ChurchMode
}

export function SaveProgressionSheet({
  open,
  onOpenChange,
  start,
  editing,
  onKept,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  start: KeepStart
  editing?: string
  onKept: (id: string, key: KeyParam) => void
}) {
  const { t } = useTranslation('practice')
  const locale = useLocale()
  const progressions = useProgressionsRepository()
  const [name, setName] = useState(start.name)
  const [line, setLine] = useState({ p: start.line, key: start.key })
  const change = {
    line: line.p,
    minor: keyFromParam(line.key).minor,
    ...(start.mode ? { mode: start.mode } : {}),
  }
  const changed = (id: string): string | null => {
    const progression = progressions.item(id)
    const edits = progressions.editing(id)
    if (!progression || !edits) return null
    return edits.save(id, { ...change, name: { ...progression.name, [locale]: name } }) ? id : null
  }
  const keep = () => {
    const kept = editing
      ? changed(editing)
      : (progressions.making?.create({ ...change, name }) ?? null)
    if (!kept) return
    onOpenChange(false)
    onKept(kept, line.key)
  }
  return (
    <NameDialog
      open={open}
      onOpenChange={onOpenChange}
      title={t(editing ? 'progressions.personal.edit' : 'progressions.personal.new')}
      nameLabel={t('progressions.personal.name')}
      name={name}
      onName={setName}
      maxLength={PROGRESSION_NAME_MAX}
      submitLabel={t(editing ? 'progressions.personal.save' : 'progressions.personal.create')}
      onSubmit={keep}
    >
      <Group surface="bare" tag="h3" title={t('progressions.personal.line')}>
        <ProgressionField
          progression={line.p}
          musicKey={keyFromParam(line.key)}
          inMode={start.mode !== undefined}
          onChange={(p, key) => setLine({ p, key: keyParam(key) })}
        />
      </Group>
    </NameDialog>
  )
}
