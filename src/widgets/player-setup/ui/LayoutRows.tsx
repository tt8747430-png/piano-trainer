import { useTranslation } from 'react-i18next'
import {
  playersOf,
  useLayoutGroups,
  usePlayerNames,
  type LaidOut,
  type LayoutRef,
  type PlayerId,
} from '@/entities/piece'
import { Picker, Row } from '@/shared/ui'

const NONE = 'none'
const PIANO = 'piano'

export function LayoutRows({
  music,
  layout,
  onLayout,
  beside,
  onBeside,
  mine,
  onMine,
}: {
  music: LaidOut
  layout: LayoutRef
  onLayout?: ((ref: LayoutRef) => void) | undefined
  beside: LayoutRef | undefined
  onBeside: (ref: LayoutRef | undefined) => void
  mine?: PlayerId | undefined
  onMine?: ((player: PlayerId | undefined) => void) | undefined
}) {
  const { t } = useTranslation('player')
  const names = usePlayerNames(music)
  const main = useLayoutGroups(music)
  const others = useLayoutGroups(music, layout)
  const players = playersOf(music)
  const hasPiano = players.some((player) => player.id === PIANO)
  const own = players.filter((player) => player.id !== PIANO)
  return (
    <>
      {onLayout ? (
        <Row
          as="static"
          title={t('parts.layout')}
          control={
            <Picker
              look="quiet"
              label={t('parts.layout')}
              value={layout}
              groups={main}
              onChange={onLayout}
            />
          }
        />
      ) : null}
      <Row
        as="static"
        title={t('parts.beside')}
        control={
          <Picker<string>
            look="quiet"
            label={t('parts.beside')}
            value={beside ?? NONE}
            groups={[
              { label: t('parts.layouts'), options: [{ value: NONE, label: t('parts.none') }] },
              ...others,
            ]}
            onChange={(next) =>
              onBeside(
                next === NONE
                  ? undefined
                  : others.flatMap((group) => group.options).find((option) => option.value === next)
                      ?.value,
              )
            }
          />
        }
      />
      {onMine && own.length > 0 ? (
        <Row
          as="static"
          title={t('parts.mine')}
          control={
            <Picker<string>
              look="quiet"
              label={t('parts.mine')}
              value={mine ?? (hasPiano ? PIANO : NONE)}
              options={[
                ...(hasPiano
                  ? [{ value: PIANO, label: names.get(PIANO) ?? PIANO }]
                  : [{ value: NONE, label: t('parts.none') }]),
                ...own.map((player) => ({
                  value: player.id,
                  label: names.get(player.id) ?? player.id,
                })),
              ]}
              onChange={(next) => onMine(next === PIANO || next === NONE ? undefined : next)}
            />
          }
        />
      ) : null}
    </>
  )
}
