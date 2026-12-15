import { ChevronLeft, X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useUp } from '@/shared/lib'
import { RoundButton } from './RoundButton'

export function BackButton({
  label,
  onClick,
  close = false,
}: {
  label?: string
  onClick?: () => void
  close?: boolean
}) {
  const { t } = useTranslation('common')
  const up = useUp()
  return (
    <RoundButton
      label={label ?? t(close ? 'close' : 'back')}
      icon={close ? X : ChevronLeft}
      onClick={onClick ?? up}
    />
  )
}
