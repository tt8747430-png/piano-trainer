import { useTranslation } from 'react-i18next'

export function RunRecord({
  accuracy,
  best,
  attempt,
}: {
  accuracy: number
  best: number | null
  attempt: number
}) {
  const { t } = useTranslation('account')
  const before = best ?? 0
  const r = 'profile.history.result'
  return (
    <p className="text-center text-subhead text-muted-foreground tabular-nums">
      {accuracy > before
        ? t(`${r}.newBestAt`, { attempt })
        : before > 0
          ? t(`${r}.bestAt`, { percent: before, attempt })
          : t(`${r}.attempt`, { attempt })}
    </p>
  )
}
