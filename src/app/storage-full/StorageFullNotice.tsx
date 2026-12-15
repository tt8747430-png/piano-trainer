import { Link } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { onFailedWrite } from '@/shared/lib'
import { ButtonLink, Notice } from '@/shared/ui'

export function StorageFullNotice() {
  const { t } = useTranslation('common')
  const [full, setFull] = useState(false)
  useEffect(() => onFailedWrite(() => setFull(true)), [])
  if (!full) return null
  return (
    <Notice
      line={t('storageFull.message')}
      detail={t('storageFull.help')}
      onClose={() => setFull(false)}
    >
      <ButtonLink
        render={<Link to="/settings/storage" />}
        className="bg-alert-foreground px-4 text-alert hover:brightness-110"
        onClick={() => setFull(false)}
      >
        {t('storageFull.settings')}
      </ButtonLink>
    </Notice>
  )
}
