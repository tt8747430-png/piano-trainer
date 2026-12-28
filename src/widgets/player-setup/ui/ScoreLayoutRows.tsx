import { useTranslation } from 'react-i18next'
import { useViewGroups, type LaidOut, type LayoutRef, type VoicesShown } from '@/entities/piece'
import { LAPTOP, useMediaQuery } from '@piano/ui/lib'
import { Picker, Row } from '@piano/ui'

const NONE = 'none'

export function ScoreLayoutRows({
  music,
  voices,
  layout,
  onLayout,
  beside,
  onBeside,
}: {
  music: LaidOut
  voices: VoicesShown
  layout: LayoutRef
  onLayout?: ((ref: LayoutRef) => void) | undefined
  beside: LayoutRef | undefined
  onBeside: (ref: LayoutRef | undefined) => void
}) {
  const { t } = useTranslation('player')
  const laptop = useMediaQuery(LAPTOP)
  const main = useViewGroups(music, voices)
  const others = useViewGroups(music, voices, layout)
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
      {laptop ? (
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
                    : others
                        .flatMap((group) => group.options)
                        .find((option) => option.value === next)?.value,
                )
              }
            />
          }
        />
      ) : null}
    </>
  )
}
