import { useTranslation } from 'react-i18next'
import { useShortcuts, type Shortcut } from '@/shared/lib/shortcuts'

const PLACES = [
  'Digit1',
  'Digit2',
  'Digit3',
  'Digit4',
  'Digit5',
  'Digit6',
  'Digit7',
  'Digit8',
  'Digit9',
]

export function useRoundShortcuts({
  action,
  answers,
  hear,
  reveal,
}: {
  action: (() => void) | null
  answers: readonly (() => void)[]
  hear: (() => void) | null
  reveal: (() => void) | null
}): void {
  const { t } = useTranslation('quiz')
  const chosen: Shortcut[] = answers.flatMap((choose, place) => {
    const code = PLACES[place]
    return code
      ? [{ label: t('shortcuts.answer'), combo: { code }, hidden: true, run: choose }]
      : []
  })
  useShortcuts(t('shortcuts.group'), [
    ...(action ? [{ label: t('shortcuts.action'), combo: { key: 'Enter' }, run: action }] : []),
    ...chosen,
    ...(chosen.length > 0 ? [{ label: t('shortcuts.answer'), shown: ['1', '–', '9'] }] : []),
    ...(hear ? [{ label: t('shortcuts.hear'), combo: { code: 'KeyR' }, run: hear }] : []),
    ...(reveal ? [{ label: t('reveal'), combo: { key: ' ' }, run: reveal }] : []),
  ])
}
