import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { OWN_NAME_MAX } from '@/entities/own-lessons'
import { Group, NewSheet, Row, say } from '@/shared/ui'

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
    <Group title={words.group}>
      <Row title={t('edit.order.name')} value={title} opens onClick={() => open(true)} />
      {children}
      <Row tone="link" title={t('own.duplicate')} onClick={onDuplicate} />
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
    </Group>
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
    <Group tone="danger" className="mt-4">
      <Row tone="danger" title={words.delete} onClick={onDelete} />
    </Group>
  )
}
