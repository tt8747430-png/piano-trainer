import { ChevronLeft, X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useUp } from './lib/up'

export type WayBack =
  | boolean
  | {
      readonly label?: string | undefined
      readonly onClick?: (() => void) | undefined
      readonly close?: boolean | undefined
    }

export function useWayBack(back: WayBack | undefined = true) {
  const { t } = useTranslation('common')
  const up = useUp()
  const { label, onClick = up, close = false } = typeof back === 'boolean' ? {} : back
  return {
    tone: 'ghost',
    icon: close ? X : ChevronLeft,
    label: label ?? t(close ? 'close' : 'back'),
    onClick,
  } as const
}
