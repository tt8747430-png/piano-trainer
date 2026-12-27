import { Play } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { UnitNote } from '../unit-note'
import { TEMPO_TERMS, type TempoUnit } from '@/shared/lib/music'
import { useServices } from '@/shared/lib/services'
import { Button } from '@piano/ui/primitives/button'
import { Input } from '@piano/ui/primitives/input'
import { NumberEntry } from '@piano/ui'
import { Picker } from '@piano/ui'

const TEMPO_TEXTS = TEMPO_TERMS.filter((term) => term.ladder).map((term) => term.text)

export interface TempoValue {
  readonly mark: number
  readonly unit: TempoUnit
  readonly text: string | null
}

export function MarkStepper({
  mark,
  low,
  high,
  label,
  onChange,
}: {
  mark: number
  low: number
  high: number
  label: string
  onChange: (mark: number) => void
}) {
  const { t } = useTranslation('music')
  return (
    <NumberEntry
      look="apart"
      label={label}
      value={mark}
      min={low}
      max={high}
      decrease={t('tempoField.slower')}
      increase={t('tempoField.faster')}
      onChange={onChange}
    />
  )
}

export function TempoField({
  value,
  onChange,
  units,
  low,
  high,
  words = true,
  children,
}: {
  value: TempoValue
  onChange: (value: TempoValue) => void
  units: readonly TempoUnit[] | null
  low: number
  high: number
  words?: boolean
  children?: React.ReactNode
}) {
  const { t } = useTranslation(['music', 'editor'])
  const { audio } = useServices()
  const custom = value.text !== null && !TEMPO_TEXTS.some((text) => text === value.text)
  const [ownWords, setOwnWords] = useState(custom)
  const textChoice = value.text === null ? '' : ownWords || custom ? 'own' : value.text
  const hear = () => {
    void audio.unlock()
    const gap = 60 / value.mark
    audio.play(
      [0, 1, 2, 3].map((beat) => ({ kind: 'click', at: beat * gap, accent: beat === 0 })),
      audio.now() + 0.05,
    )
  }
  return (
    <div className="flex flex-col gap-3">
      {units ? (
        <FieldRow name={t('tempoField.beat')}>
          <Picker
            look="bare"
            label={t('tempoField.beat')}
            value={value.unit}
            face={(unit) => <UnitNote unit={unit} className="text-2xl leading-none" />}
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
            t('tempoField.bpm')
          ) : (
            <>
              <UnitNote unit={value.unit} className="text-2xl leading-none" /> =
            </>
          )
        }
      >
        <div className="flex items-center gap-2">
          <MarkStepper
            mark={value.mark}
            low={low}
            high={high}
            label={t('tempoField.bpm')}
            onChange={(mark) => onChange({ ...value, mark })}
          />
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={t('tempoField.hear')}
            title={t('tempoField.hear')}
            className="shrink-0 text-link"
            onClick={hear}
          >
            <Play aria-hidden className="fill-current" />
          </Button>
        </div>
      </FieldRow>
      {children}
      {words ? (
        <>
          <FieldRow name={t('tempoField.text')}>
            <Picker
              look="bare"
              label={t('tempoField.text')}
              value={textChoice}
              options={[
                { value: '', label: t('tempoField.noText') },
                ...TEMPO_TEXTS.map((text) => ({ value: text, label: text })),
                { value: 'own', label: t('tempoField.ownText') },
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
              aria-label={t('tempoField.ownText')}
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
