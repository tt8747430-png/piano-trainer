import { cloneElement, type ComponentProps, type ReactElement } from 'react'
import { useTranslation } from 'react-i18next'
import { ActionMenu } from '@/shared/ui'
import type { Printed, PrintedSign } from '../model/printed'
import { useOpenCategory } from '../model/use-open-category'
import { SectionMenu } from './SectionMenu'
import { StaffMenu } from './StaffMenu'
import { TempoChangePopover, TempoPopover } from '@/features/edit-score'

type Trigger = ReactElement<ComponentProps<'button'>>

function SignButton({ sign, trigger }: { sign: PrintedSign; trigger: Trigger }) {
  const open = useOpenCategory()
  return cloneElement(trigger, { onClick: () => open(sign) })
}

function SignsMenu({ signs, trigger }: { signs: readonly PrintedSign[]; trigger: Trigger }) {
  const { t } = useTranslation('editor')
  const open = useOpenCategory()
  const nameOf = (sign: PrintedSign) =>
    sign.kind === 'clef'
      ? t('printed.signs.clef')
      : sign.kind === 'key'
        ? t('printed.signs.key')
        : t('printed.signs.time')
  return (
    <ActionMenu
      label={signs.map(nameOf).join(' · ')}
      trigger={null}
      render={trigger}
      actions={signs.map((sign) => ({
        key: sign.kind,
        label: nameOf(sign),
        onSelect: () => open(sign),
      }))}
    />
  )
}

export function PrintedEdit({ printed, trigger }: { printed: Printed; trigger: Trigger }) {
  switch (printed.kind) {
    case 'tempo':
      return <TempoPopover trigger={trigger} />
    case 'tempoChange':
      return <TempoChangePopover trigger={trigger} opens="double" at={printed.at} />
    case 'section':
      return <SectionMenu section={printed.section} trigger={trigger} />
    case 'key':
    case 'time':
    case 'clef':
    case 'repeats':
    case 'text':
      return <SignButton sign={printed} trigger={trigger} />
    case 'staff':
      return <StaffMenu staves={printed.staves} trigger={trigger} />
    case 'signs':
      return <SignsMenu signs={printed.signs} trigger={trigger} />
  }
}
