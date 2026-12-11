import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { OWN_NAME_MAX } from '@/entities/own-lessons'
import {
  ActionRow,
  DangerGroup,
  DangerRow,
  NewSheet,
  RowButton,
  say,
  SettingsGroup,
} from '@/shared/ui'

export interface OwnItemWords {
  readonly group: string
  readonly rename: string
  readonly delete: string
}

export function OwnItemRows({
  title,
  words,
  onRename,
  onDuplicate,
  children,
}: {
  title: string
  words: Pick<OwnItemWords, 'group' | 'rename'>
  onRename: (name: string) => boolean
  onDuplicate: () => void
  children?: ReactNode
}) {
  const { t } = useTranslation('learn')
  const [renaming, setRenaming] = useState(false)
  const [name, setName] = useState(title)
  const [failed, setFailed] = useState(false)
  const open = (next: boolean) => {
    setRenaming(next)
    setName(title)
    setFailed(false)
  }
  return (
    <SettingsGroup flush title={words.group}>
      <RowButton title={t('edit.order.name')} value={title} opens onClick={() => open(true)} />
      {children}
      <ActionRow title={t('own.duplicate')} onClick={onDuplicate} />
      <NewSheet
        open={renaming}
        onOpenChange={open}
        title={words.rename}
        nameLabel={t('edit.order.name')}
        name={name}
        onName={setName}
        maxLength={OWN_NAME_MAX}
        createLabel={t('own.rename')}
        failed={failed ? t('own.lessonFailed') : null}
        onCreate={() => {
          if (!onRename(name)) return setFailed(true)
          setRenaming(false)
          say(t('own.renamed'))
        }}
      />
    </SettingsGroup>
  )
}

export function OwnDeleteGroup({
  words,
  onDelete,
}: {
  words: Pick<OwnItemWords, 'delete'>
  onDelete: () => void
}) {
  return (
    <DangerGroup className="mt-4">
      <DangerRow title={words.delete} onClick={onDelete} />
    </DangerGroup>
  )
}
