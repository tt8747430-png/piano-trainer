import { Link } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { onSavesHeld } from '@/shared/lib'
import { Button, Notice } from '@piano/ui'

export function StorageFullNotice() {
  const { t } = useTranslation('common')
  const [full, setFull] = useState(false)
  useEffect(() => onSavesHeld(setFull), [])
  if (!full) return null
  return (
    <Notice
      line={t('storageFull.message')}
      detail={t('storageFull.help')}
      onClose={() => setFull(false)}
    >
      <Button
        tone="outline"
        render={<Link to="/settings/storage" />}
        onClick={() => setFull(false)}
      >
        {t('storageFull.settings')}
      </Button>
    </Notice>
  )
}
