import { useTranslation } from 'react-i18next'
import { FOLDER_NAME_MAX, type FolderLook } from '@/entities/library'
import { NameField } from '@/shared/ui'
import { LookFields } from './LookFields'

export interface FolderEdit {
  readonly name: string
  readonly look: FolderLook
}

export function FolderEditPanel({
  value,
  placeholder,
  onChange,
  onDone,
}: {
  value: FolderEdit
  placeholder: string
  onChange: (value: FolderEdit) => void
  onDone: () => void
}) {
  const { t } = useTranslation('songs')
  return (
    <form
      aria-label={t('playlist.edit')}
      onSubmit={(event) => {
        event.preventDefault()
        onDone()
      }}
      className="flex flex-col gap-6 card p-4"
    >
      <NameField
        label={t('playlist.name')}
        value={value.name}
        placeholder={placeholder}
        enterKeyHint="done"
        maxLength={FOLDER_NAME_MAX}
        onChange={(event) => onChange({ ...value, name: event.target.value })}
      />
      <LookFields
        pictures={false}
        look={value.look}
        onChange={(look) => onChange({ ...value, look })}
      />
    </form>
  )
}
