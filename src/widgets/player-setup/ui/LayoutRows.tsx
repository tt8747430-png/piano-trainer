import { useTranslation } from 'react-i18next'
import { useLayoutGroups, type LaidOut, type LayoutRef } from '@/entities/piece'
import { Picker, Row } from '@/shared/ui'

const NONE = 'none'

export function LayoutRows({
  music,
  layout,
  onLayout,
  beside,
  onBeside,
}: {
  music: LaidOut
  layout: LayoutRef
  onLayout?: ((ref: LayoutRef) => void) | undefined
  beside: LayoutRef | undefined
  onBeside: (ref: LayoutRef | undefined) => void
}) {
  const { t } = useTranslation('player')
  const main = useLayoutGroups(music)
  const others = useLayoutGroups(music, layout)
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
    </>
  )
}
