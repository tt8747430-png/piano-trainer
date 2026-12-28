import { useCoverColours } from '@piano/ui/music'
import type { CoverLook } from '@piano/ui/music'
import { ColourChoice, Field } from '@piano/ui'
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
  const coverColours = useCoverColours()
  return (
    <form
      aria-label={t('playlist.edit')}
      onSubmit={(event) => {
        event.preventDefault()
        onDone()
      }}
      className="flex flex-col gap-6 card p-4"
    >
      <Field
        holds="name"
        label={t('playlist.name')}
        value={value.name}
        placeholder={placeholder}
        maxLength={PLAYLIST_NAME_MAX}
        onChange={(name) => onChange({ ...value, name })}
      />
      <Field label={coverColours.label}>
        <ColourChoice
          {...coverColours}
          value={value.look.paint}
          onChange={(paint) => onChange({ ...value, look: { ...value.look, paint } })}
        />
      </Field>
    </form>
  )
}
