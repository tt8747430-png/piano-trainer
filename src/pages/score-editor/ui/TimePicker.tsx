import { Pencil } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { meterBar } from '@/features/edit-score'
import { barMeter, barsOf, forcesOf } from '@/entities/piece'
import { barTicks, meterParts, meterSymbol, type Meter, type Tick } from '@/shared/lib/music'
import {
  TimeSignatureTiles,
  TimeSignatureWheels,
  type TimeSignatureValue,
} from '@/shared/ui/pickers/time-signature-field'
import { Group, Row } from '@/shared/ui'
import { Button } from '@/shared/ui/primitives/button'
import { useEditorState, useScoreEditorContext } from '../model/editor-context'
import { useSignatureFrom } from '../model/use-signature-from'
import { PickerActions, SignPicker } from './SignPicker'

const unitTicks = (meter: Meter): Tick => barTicks(meter) / meterParts(meter).count

function pickupBeats(ticks: Tick, meter: Meter): number {
  if (ticks >= barTicks(meter)) return 0
  return Math.max(0, Math.round(ticks / unitTicks(meter)))
}

interface Chosen {
  readonly value: TimeSignatureValue
  readonly pickup: number
  readonly hidden: boolean
}

const sameChosen = (a: Chosen, b: Chosen) =>
  a.value.meter === b.value.meter &&
  a.value.symbol === b.value.symbol &&
  a.value.grouping?.join('+') === b.value.grouping?.join('+') &&
  a.pickup === b.pickup &&
  a.hidden === b.hidden

function useTimeAt() {
  const { actions } = useScoreEditorContext()
  const { from, song } = useSignatureFrom()
  const draft = useEditorState((state) => state.draft)
  const meter = barMeter(draft, from)
  const first = barsOf(draft)[0]?.bar.ticks ?? barTicks(draft.meter)
  const marked = barsOf(draft)
    .slice(0, from + 1)
    .findLast(({ bar }) => bar.meterChange)?.bar.meterChange
  const symbolShown = marked ? marked.symbol !== undefined : draft.timeSymbol === true
  const grouping = forcesOf(draft)[from]?.grouping
  const written: Chosen = {
    value: {
      meter,
      symbol: meterSymbol(meter) !== null && symbolShown,
      ...(grouping ? { grouping } : {}),
    },
    pickup: song ? pickupBeats(first, draft.meter) : 0,
    hidden: draft.timeHidden === true,
  }
  const barred = (each: Meter) => each !== meter && meterBar(draft, from, each) !== null
  const write = ({ value, pickup: asked, hidden }: Chosen) => {
    const pickup = Math.min(asked, meterParts(value.meter).count - 1)
    actions.dispatch({
      type: 'time',
      bar: from,
      time: {
        meter: value.meter,
        grouping: value.grouping ?? null,
        ...(meterSymbol(value.meter) !== null ? { timeSymbol: value.symbol } : {}),
        ...(song
          ? {
              pickup: pickup === 0 ? barTicks(value.meter) : pickup * unitTicks(value.meter),
              timeHidden: hidden,
            }
          : {}),
      },
    })
  }
  return { song, written, barred, write }
}

function Customize() {
  const { t } = useTranslation('music')
  const { song, written, barred, write } = useTimeAt()
  const [staged, setStaged] = useState<Chosen | null>(null)
  const chosen = staged ?? written
  const blocked = barred(chosen.value.meter)
  const label = t('timeField.customize')
  const trigger = (
    <Button variant="outline" className="h-12 justify-start gap-2.5 rounded-control px-4">
      <Pencil data-icon="inline-start" aria-hidden />
      {label}
    </Button>
  )
  return (
    <SignPicker
      title={t('timeField.customizeTitle')}
      trigger={trigger}
      onOpenChange={() => setStaged(null)}
    >
      {(close) => (
        <div className="flex flex-col gap-4">
          <TimeSignatureWheels
            value={chosen.value}
            onChange={(value) => setStaged({ ...chosen, value })}
            pickup={
              song
                ? { beats: chosen.pickup, onChange: (pickup) => setStaged({ ...chosen, pickup }) }
                : undefined
            }
          />
          {song ? (
            <Group>
              <Row
                as="switch"
                title={t('timeField.hidden')}
                description={t('timeField.hiddenHow')}
                checked={chosen.hidden}
                onCheckedChange={(hidden) => setStaged({ ...chosen, hidden })}
              />
            </Group>
          ) : null}
          <div className="flex items-center justify-end gap-3">
            {blocked ? (
              <p role="status" className="min-w-0 flex-1 text-sm text-destructive">
                {t('timeField.barred')}
              </p>
            ) : null}
            <PickerActions
              changed={!blocked && !sameChosen(chosen, written)}
              onCancel={close}
              onApply={() => {
                write(chosen)
                close()
              }}
            />
          </div>
        </div>
      )}
    </SignPicker>
  )
}

export function TimePicker({ after }: { after?: ReactNode }) {
  const { written, barred, write } = useTimeAt()
  return (
    <TimeSignatureTiles
      value={written.value}
      onChange={(value) => write({ ...written, value })}
      barred={barred}
      customize={<Customize />}
      after={after}
    />
  )
}
