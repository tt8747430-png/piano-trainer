import { useCoverColours, type CoverLook } from '@piano/ui/music'
import { Choice, KeptField } from '@piano/ui'
import { useTranslation } from 'react-i18next'
import { PLAYLIST_NAME_MAX } from '@/entities/library'

export function PlaylistEditPanel({
  name,
  look,
  onRename,
  onLook,
  onDone,
}: {
  name: string
  look: CoverLook
  onRename: (name: string) => void
  onLook: (look: CoverLook) => void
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
      <KeptField
        required
        holds="name"
        label={t('playlist.name')}
        value={name}
        placeholder={name}
        maxLength={PLAYLIST_NAME_MAX}
        onKeep={onRename}
      />
      <Choice
        field
        {...coverColours}
        value={look.paint}
        onChange={(paint) => onLook({ ...look, paint })}
      />
    </form>
  )
}
