import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { ENGRAVING_RANGE, PERCENT_MEASURES, type EngravingMeasure } from '@piano/music/notation'
import { Choice, Group, Slider } from '@piano/ui'
import { useLayoutEdit, type ChoiceId, type SectionId } from './layout-edit'

export function LayoutSection({
  id,
  value,
  children,
}: {
  id: SectionId
  value: string
  children: ReactNode
}) {
  const { t } = useTranslation('editor')
  const { isOpen, toggle } = useLayoutEdit()
  return (
    <Group
      level="row"
      tag="h3"
      surface="bare"
      title={t(`layout.groups.${id}`)}
      value={value}
      fold={{ open: isOpen(id), toggle: () => toggle(id) }}
    >
      {children}
    </Group>
  )
}

export function LayoutChoices({ of }: { of: readonly ChoiceId[] }) {
  const { choices } = useLayoutEdit()
  return of.map((id) => {
    const { look, label, value, options } = choices[id]
    const choose = (chosen: string) => options.find((each) => each.value === chosen)?.choose()
    return look === 'field' ? (
      <Choice key={id} field label={label} value={value} options={options} onChange={choose} />
    ) : (
      <div key={id} className="contents">
        {look === 'titledRows' ? <span>{label}</span> : null}
        <Choice look="rows" label={label} value={value} options={options} onChange={choose} />
      </div>
    )
  })
}

export function ChoiceSection({
  id,
  of,
  says = of.slice(0, 1),
}: {
  id: SectionId
  of: readonly ChoiceId[]
  says?: readonly ChoiceId[]
}) {
  const { said } = useLayoutEdit()
  return (
    <LayoutSection id={id} value={says.map(said).join(' · ')}>
      <LayoutChoices of={of} />
    </LayoutSection>
  )
}

export function LayoutMeasures({ of }: { of: readonly EngravingMeasure[] }) {
  const { t } = useTranslation('editor')
  const { layout, changeRules } = useLayoutEdit()
  return of.map((measure) => (
    <Slider
      key={measure}
      label={t(`layout.engravingMeasures.${measure}`)}
      unit={t(PERCENT_MEASURES.includes(measure) ? 'layout.units.percent' : 'layout.units.spaces')}
      {...ENGRAVING_RANGE[measure]}
      value={layout[measure]}
      onCommit={(value) => changeRules({ [measure]: value })}
    />
  ))
}

export function SectionRows({ children }: { children: ReactNode }) {
  return <div className="-mx-4 flex flex-col rows-line *:pe-4">{children}</div>
}
