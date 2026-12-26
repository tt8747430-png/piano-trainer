import { useTranslation } from 'react-i18next'
import { playersOf, usePlayerNames, type LaidOut, type PlayerId } from '@/entities/piece'
import { Picker, Row } from '@/shared/ui'

const NONE = 'none'
const PIANO = 'piano'

const besidePiano = (music: LaidOut) => playersOf(music).filter((player) => player.id !== PIANO)

export const choosesPart = (music: LaidOut): boolean => besidePiano(music).length > 0

export function MyPartRow({
  music,
  mine,
  onMine,
}: {
  music: LaidOut
  mine: PlayerId | undefined
  onMine: (player: PlayerId | undefined) => void
}) {
  const { t } = useTranslation('player')
  const names = usePlayerNames(music)
  const hasPiano = playersOf(music).some((player) => player.id === PIANO)
  return (
    <Row
      as="static"
      title={t('parts.mine')}
      control={
        <Picker<string>
          look="quiet"
          label={t('parts.mine')}
          value={mine ?? (hasPiano ? PIANO : NONE)}
          options={[
            hasPiano
              ? { value: PIANO, label: names.get(PIANO) ?? PIANO }
              : { value: NONE, label: t('parts.none') },
            ...besidePiano(music).map((player) => ({
              value: player.id,
              label: names.get(player.id) ?? player.id,
            })),
          ]}
          onChange={(next) => onMine(next === PIANO || next === NONE ? undefined : next)}
        />
      }
    />
  )
}
