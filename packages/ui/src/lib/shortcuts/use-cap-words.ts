import { use } from 'react'
import { useTranslation } from 'react-i18next'
import { ShortcutsContext } from './shortcuts-context'

const ON_A_MAC: Readonly<Record<string, string>> = { Backspace: '⌫', Delete: '⌦' }

export function useCapWords(): (cap: string) => string {
  const { t } = useTranslation('common')
  const mac = use(ShortcutsContext)?.mac ?? false
  return (cap) => {
    if (cap === 'Space') return t('shortcuts.space')
    return (mac ? ON_A_MAC[cap] : undefined) ?? cap
  }
}
