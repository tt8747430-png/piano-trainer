import { Children, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { SWING_FEELS, type SwingFeel } from '@/shared/lib/schedule'
import { Group, Labelled, Choice } from '@/shared/ui'
import { SwingPicture } from './SwingPicture'

export function SwingField({
  swing,
  onSwing,
}: {
  swing: SwingFeel
  onSwing: (feel: SwingFeel) => void
}) {
  const { t } = useTranslation('player')
  return (
    <Labelled label={t('swing.label')} info={t('swing.about')}>
      <Choice
        look="tiles"
        label={t('swing.label')}
        value={swing}
        columns={4}
        options={SWING_FEELS.map((feel) => ({
          value: feel,
          label: t(`swing.${feel}`),
          icon: <SwingPicture feel={feel} />,
        }))}
        onChange={onSwing}
      />
    </Labelled>
  )
}

export function PlayingSection({
  swing,
  onSwing,
  children,
}: {
  swing: SwingFeel | null
  onSwing: (feel: SwingFeel) => void
  children?: ReactNode
}) {
  const { t } = useTranslation('player')
  const field = swing === null ? null : <SwingField swing={swing} onSwing={onSwing} />
  if (Children.toArray(children).length === 0) return field
  return (
    <Group surface="bare" title={t('playing')} className="gap-5">
      {field}
      {children}
    </Group>
  )
}
