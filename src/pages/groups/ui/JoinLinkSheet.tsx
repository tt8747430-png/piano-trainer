import { useNavigate } from '@tanstack/react-router'
import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { inviteCodeOf } from '@/features/share'
import { AdaptiveDialog, TextField } from '@piano/ui'

export function JoinLinkSheet({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const { t } = useTranslation('songs')
  const navigate = useNavigate()
  const field = useRef<HTMLElement | null>(null)
  const [link, setLink] = useState('')
  const [wrong, setWrong] = useState(false)
  const openInvite = () => {
    const code = inviteCodeOf(link)
    if (!code) return setWrong(true)
    onOpenChange(false)
    setLink('')
    void navigate({ to: '/songs/groups/join', search: { code } })
  }
  return (
    <AdaptiveDialog
      open={open}
      onOpenChange={onOpenChange}
      title={t('groups.joinLink')}
      initialFocus={() => field.current ?? true}
      submit={{
        label: t('groups.joinLinkOpen'),
        disabled: link.trim() === '',
        error: wrong ? t('groups.joinLinkWrong') : null,
        onSubmit: openInvite,
      }}
    >
      <TextField
        holds="name"
        ref={(node) => {
          field.current = node
        }}
        label={t('groups.joinLinkField')}
        placeholder={t('groups.joinLinkPlaceholder')}
        value={link}
        inputMode="url"
        enterKeyHint="go"
        aria-invalid={wrong}
        onChange={(value) => {
          setLink(value)
          setWrong(false)
        }}
      />
    </AdaptiveDialog>
  )
}
