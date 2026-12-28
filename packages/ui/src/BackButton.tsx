import { useUp } from './lib/up'
import { ChevronLeft, X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from './Button'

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
    <Button
      tone="ghost"
      label={label ?? t(close ? 'close' : 'back')}
      icon={close ? X : ChevronLeft}
      onClick={onClick ?? up}
    />
  )
}
