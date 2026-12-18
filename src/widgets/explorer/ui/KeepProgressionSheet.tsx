import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  OWN_PROGRESSION_NAME_MAX,
  usePracticeLibraryStoreApi,
  type OwnProgressionId,
} from '@/entities/practice-library'
import { saveProgression } from '@/features/manage-items'
import { keyFromParam, keyParam, type ChurchMode, type KeyParam } from '@/shared/lib/music'
import { NewSheet, SheetPart } from '@/shared/ui'
import { ProgressionField } from './ProgressionField'

export interface KeepStart {
  readonly name: string
  readonly line: string
  readonly key: KeyParam
  readonly mode?: ChurchMode
}

export function KeepProgressionSheet({
  open,
  onOpenChange,
  start,
  editing,
  onKept,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  start: KeepStart
  editing?: OwnProgressionId
  onKept: (id: OwnProgressionId, key: KeyParam) => void
}) {
  const { t } = useTranslation('practice')
  const store = usePracticeLibraryStoreApi()
  const [name, setName] = useState(start.name)
  const [line, setLine] = useState({ p: start.line, key: start.key })
  const keep = () => {
    const kept = saveProgression(
      store,
      {
        name,
        line: line.p,
        minor: keyFromParam(line.key).minor,
        ...(start.mode ? { mode: start.mode } : {}),
      },
      editing,
    )
    if (!kept) return
    onOpenChange(false)
    onKept(kept, line.key)
  }
  return (
    <NewSheet
      open={open}
      onOpenChange={onOpenChange}
      title={t(editing ? 'progressions.personal.edit' : 'progressions.personal.new')}
      nameLabel={t('progressions.personal.name')}
      name={name}
      onName={setName}
      maxLength={OWN_PROGRESSION_NAME_MAX}
      createLabel={t(editing ? 'progressions.personal.save' : 'progressions.personal.create')}
      onCreate={keep}
    >
      <SheetPart title={t('progressions.personal.line')}>
        <ProgressionField
          progression={line.p}
          musicKey={keyFromParam(line.key)}
          inMode={start.mode !== undefined}
          onChange={(p, key) => setLine({ p, key: keyParam(key) })}
        />
      </SheetPart>
    </NewSheet>
  )
}
