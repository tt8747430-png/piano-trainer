import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Group } from './Group'
import { Row } from './Row'
import { NameDialog } from './NameDialog'
import { say } from './say'

export function ItemActionRows({
  title,
  group,
  rename,
  maxLength,
  onRename,
  onDuplicate,
  children,
}: {
  title: string
  group: string
  rename: string
  maxLength: number
  onRename: (name: string) => boolean
  onDuplicate: () => void
  children?: ReactNode
}) {
  const { t } = useTranslation('common')
  const [renaming, setRenaming] = useState(false)
  const [name, setName] = useState(title)
  const [failed, setFailed] = useState(false)
  const open = (next: boolean) => {
    setRenaming(next)
    setName(title)
    setFailed(false)
  }
  return (
    <Group title={group}>
      <Row title={t('item.name')} value={title} opens onClick={() => open(true)} />
      {children}
      <Row tone="link" title={t('item.duplicate')} onClick={onDuplicate} />
      <NameDialog
        open={renaming}
        onOpenChange={open}
        title={rename}
        nameLabel={t('item.name')}
        name={name}
        onName={setName}
        maxLength={maxLength}
        submitLabel={t('item.rename')}
        error={failed ? t('item.nameFailed', { max: maxLength }) : null}
        onSubmit={() => {
          if (!onRename(name)) return setFailed(true)
          setRenaming(false)
          say(t('item.renamed'))
        }}
      />
    </Group>
  )
}
