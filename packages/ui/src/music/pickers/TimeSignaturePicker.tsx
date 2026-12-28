import { Pencil } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import type { Meter } from '@piano/music'
import { Button } from '../../Button'
import { Group } from '../../Group'
import { Row } from '../../Row'
import { Sheet } from '../../Sheet'
import {
  TimeSignatureTiles,
  TimeSignatureWheels,
  type TimeSignatureValue,
} from './time-signature-field'

export interface WrittenTime extends TimeSignatureValue {
  readonly hidden: boolean
  readonly pickup?: number | undefined
}

const same = (a: WrittenTime, b: WrittenTime) =>
  a.meter === b.meter &&
  a.symbol === b.symbol &&
  a.grouping?.join('+') === b.grouping?.join('+') &&
  a.pickup === b.pickup &&
  a.hidden === b.hidden

const withValue = ({ hidden, pickup }: WrittenTime, value: TimeSignatureValue): WrittenTime => ({
  ...value,
  hidden,
  pickup,
})

function Customize({
  value,
  onChange,
  barred,
}: {
  value: WrittenTime
  onChange: (value: WrittenTime) => void
  barred: (meter: Meter) => boolean
}) {
  const { t } = useTranslation(['music', 'common'])
  const [staged, setStaged] = useState<WrittenTime | null>(null)
  const chosen = staged ?? value
  const blocked = barred(chosen.meter)
  const { pickup } = chosen
  return (
    <Sheet
      laptop="popover"
      title={t('music:timeField.customizeTitle')}
      button={
        <Button tone="outline" size="large" icon={Pencil} className="justify-start">
          {t('music:timeField.customize')}
        </Button>
      }
      onOpenChange={() => setStaged(null)}
      footer={
        blocked ? (
          <p role="status" className="text-sm text-destructive-text">
            {t('music:timeField.barred')}
          </p>
        ) : undefined
      }
      apply={{
        label: t('common:picker.apply'),
        onApply: () => onChange(chosen),
        disabled: same(chosen, value),
        reason: blocked ? t('music:timeField.barred') : undefined,
      }}
    >
      <TimeSignatureWheels
        value={chosen}
        onChange={(next) => setStaged(withValue(chosen, next))}
        pickup={
          pickup === undefined
            ? undefined
            : { beats: pickup, onChange: (beats) => setStaged({ ...chosen, pickup: beats }) }
        }
      />
      <Group>
        <Row
          as="switch"
          title={t('music:timeField.hidden')}
          description={t('music:timeField.hiddenHow')}
          checked={chosen.hidden}
          onCheckedChange={(hidden) => setStaged({ ...chosen, hidden })}
        />
      </Group>
    </Sheet>
  )
}

const NONE_BARRED = () => false

export function TimeSignaturePicker({
  value,
  onChange,
  barred = NONE_BARRED,
  after,
}: {
  value: WrittenTime
  onChange: (value: WrittenTime) => void
  barred?: (meter: Meter) => boolean
  after?: ReactNode
}) {
  return (
    <TimeSignatureTiles
      value={value}
      onChange={(next) => onChange(withValue(value, next))}
      barred={barred}
      customize={<Customize value={value} onChange={onChange} barred={barred} />}
      after={after}
    />
  )
}
