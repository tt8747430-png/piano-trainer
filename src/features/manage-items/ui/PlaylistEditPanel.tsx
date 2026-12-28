import { LookFields } from '@piano/ui/music'
import type { CoverLook } from '@piano/ui/music'
import { NameField } from '@piano/ui'
import { useTranslation } from 'react-i18next'
import { PLAYLIST_NAME_MAX } from '@/entities/library'

export interface PlaylistEdit {
  readonly name: string
  readonly look: CoverLook
}

export function PlaylistEditPanel({
  value,
  placeholder,
  onChange,
  onDone,
}: {
  value: PlaylistEdit
  placeholder: string
  onChange: (value: PlaylistEdit) => void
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
        maxLength={PLAYLIST_NAME_MAX}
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
