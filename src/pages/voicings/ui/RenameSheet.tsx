import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useVoicingsStoreApi, type SavedVoicing } from '@/entities/voicing-library'
import { renameVoicing } from '@/features/manage-voicings'
import { NameDialog } from '@piano/ui'

export function RenameSheet({
  voicing,
  onClose,
}: {
  voicing: SavedVoicing | undefined
  onClose: () => void
}) {
  const { t } = useTranslation('practice')
  const store = useVoicingsStoreApi()
  const [typed, setTyped] = useState<string | null>(null)
  const name = typed ?? voicing?.name ?? ''
  return (
    <NameDialog
      open={voicing !== undefined}
      onOpenChange={(next) => {
        if (!next) {
          setTyped(null)
          onClose()
        }
      }}
      title={t('voicings.rename')}
      nameLabel={t('voicings.capture.name')}
      name={name}
      onName={setTyped}
      maxLength={60}
      submitLabel={t('voicings.rename')}
      onSubmit={() => {
        if (voicing) renameVoicing(store, voicing.id, name)
        setTyped(null)
        onClose()
      }}
    />
  )
}
