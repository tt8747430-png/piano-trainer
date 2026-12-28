import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { MusicSign } from '../MusicSign'
import { TEMPO_TERMS, type TempoUnit } from '@piano/music'
import { PlayButton } from '../../PlayButton'
import { Input } from '../../primitives/input'
import { Stepper } from '../../Stepper'
import { Picker } from '../../Picker'

const TEMPO_TEXTS = TEMPO_TERMS.filter((term) => term.ladder).map((term) => term.text)

export interface TempoValue {
  readonly mark: number
  readonly unit: TempoUnit
  readonly text: string | null
}

export function TempoForm({
  value,
  onChange,
  onHear,
  units,
  low,
  high,
  words = true,
  children,
}: {
  value: TempoValue
  onChange: (value: TempoValue) => void
  onHear: (mark: number) => void
  units: readonly TempoUnit[] | null
  low: number
  high: number
  words?: boolean
  children?: React.ReactNode
}) {
  const { t } = useTranslation(['music', 'editor'])
  const custom = value.text !== null && !TEMPO_TEXTS.some((text) => text === value.text)
  const [ownWords, setOwnWords] = useState(custom)
  const textChoice = value.text === null ? '' : ownWords || custom ? 'own' : value.text
  return (
    <div className="flex flex-col gap-3">
      {units ? (
        <FieldRow name={t('tempoForm.beat')}>
          <Picker
            look="bare"
            label={t('tempoForm.beat')}
            value={value.unit}
            face={(unit) => <MusicSign sign={{ note: unit }} em={24} />}
            options={units.map((unit) => ({
              value: unit,
              label: t(`editor:tempo.units.${unit}`),
            }))}
            onChange={(unit) => onChange({ ...value, unit })}
          />
        </FieldRow>
      ) : null}
      <FieldRow
        name={
          units ? (
            t('tempoForm.bpm')
          ) : (
            <>
              <MusicSign sign={{ note: value.unit }} em={24} /> =
            </>
          )
        }
      >
        <div className="flex items-center gap-2">
          <Stepper
            typed
            look="apart"
            value={value.mark}
            min={low}
            max={high}
            label={t('tempoForm.bpm')}
            onChange={(mark) => onChange({ ...value, mark })}
            decrease={t('tempoForm.slower')}
            increase={t('tempoForm.faster')}
          />
          <PlayButton
            label={t('tempoForm.hear')}
            playing={false}
            onPlay={() => onHear(value.mark)}
          />
        </div>
      </FieldRow>
      {children}
      {words ? (
        <>
          <FieldRow name={t('tempoForm.text')}>
            <Picker
              look="bare"
              label={t('tempoForm.text')}
              value={textChoice}
              options={[
                { value: '', label: t('tempoForm.noText') },
                ...TEMPO_TEXTS.map((text) => ({ value: text, label: text })),
                { value: 'own', label: t('tempoForm.ownText') },
              ]}
              onChange={(choice) => {
                setOwnWords(choice === 'own')
                onChange({
                  ...value,
                  text:
                    choice === '' ? null : choice === 'own' ? (custom ? value.text : '') : choice,
                })
              }}
            />
          </FieldRow>
          {textChoice === 'own' ? (
            <Input
              aria-label={t('tempoForm.ownText')}
              value={value.text ?? ''}
              maxLength={40}
              onChange={(event) => onChange({ ...value, text: event.target.value })}
              className="h-11 rounded-control bg-card text-base"
            />
          ) : null}
        </>
      ) : null}
    </div>
  )
}

export function FieldRow({ name, children }: { name: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="flex min-h-11 items-center gap-3 large-text:flex-wrap large-text:gap-y-1">
      <span aria-hidden className="w-24 shrink-0 text-sm large-text:w-full">
        {name}
      </span>
      <div className="flex min-w-0 flex-1 justify-end">{children}</div>
    </div>
  )
}
