import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import {
  fitInversion,
  isInversion,
  midi,
  type Inversion,
  type KeyRange,
  type Midi,
  type RowPosition,
} from '@/shared/lib/music'
import { SettingField } from './SettingField'
import { useInversionOptions } from './choice-options'
import { KeyDiagram } from './KeyDiagram'
import { Labelled } from './Labelled'
import { Choice } from './Choice'

const REACH: KeyRange = { from: midi(60), to: midi(76) }
const C_POSITIONS: readonly {
  readonly name: 'root' | 'first' | 'second'
  readonly keys: readonly Midi[]
  readonly notes: string
}[] = [
  { name: 'root', keys: [60, 64, 67].map(midi), notes: 'C E G' },
  { name: 'first', keys: [64, 67, 72].map(midi), notes: 'E G C' },
  { name: 'second', keys: [67, 72, 76].map(midi), notes: 'G C E' },
]

function PositionsAbout() {
  const { t } = useTranslation('music')
  return (
    <div className="flex flex-col gap-3">
      <p>{t('position.startAbout')}</p>
      <ul className="grid grid-cols-3 gap-2">
        {C_POSITIONS.map(({ name, keys, notes }) => (
          <li key={name} className="flex flex-col items-center gap-1 text-center text-xs">
            <KeyDiagram
              keys={keys}
              range={REACH}
              label={t('positionKeys', { position: t(`inversionName.${name}`), notes })}
            />
            <span className="font-semibold">{t(`inversionName.${name}`)}</span>
            <span className="text-muted-foreground">{notes}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function PositionField({
  notes,
  position,
  disabled = false,
  info,
  rows = false,
  onChange,
}: {
  notes: number
  position: RowPosition
  disabled?: boolean
  info?: ReactNode
  rows?: boolean
  onChange: (change: { inversion?: Inversion; nearest?: boolean }) => void
}) {
  const { t } = useTranslation('music')
  const inversions = useInversionOptions(notes)
  const Field = rows ? SettingField : Labelled
  return (
    <>
      <Field label={t('position.first')} info={info ?? <PositionsAbout />}>
        <Choice
          options={inversions}
          label={t('position.first')}
          disabled={disabled}
          value={fitInversion(position.inversion, notes)}
          onChange={(inversion) => {
            if (isInversion(inversion)) onChange({ inversion })
          }}
        />
      </Field>
      <Field label={t('position.voicing.label')} info={t('position.voicing.info')}>
        <Choice
          label={t('position.voicing.label')}
          value={position.nearest ? 'led' : 'block'}
          disabled={disabled}
          options={(['led', 'block'] as const).map((voicing) => ({
            value: voicing,
            label: t(`position.voicing.${voicing}`),
          }))}
          onChange={(voicing) => onChange({ nearest: voicing === 'led' })}
        />
      </Field>
    </>
  )
}
