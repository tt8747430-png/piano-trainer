import { useTranslation } from 'react-i18next'
import { isHandful } from '../model/handful'
import { useMidiChord } from '../use-midi-chord'
import { isMidiConnected, useMidiConnection } from '../use-midi-connection'

export function AgainFromKeys({ onAgain }: { onAgain: () => void }) {
  const { t } = useTranslation('common')
  const { connection } = useMidiConnection()
  useMidiChord((keys) => {
    if (isHandful(keys)) onAgain()
  })
  return isMidiConnected(connection) ? (
    <p className="text-center text-sm text-balance text-muted-foreground">{t('playIn.again')}</p>
  ) : null
}
