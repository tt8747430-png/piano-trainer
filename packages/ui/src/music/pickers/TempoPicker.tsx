import { NumberField } from '@base-ui/react/number-field'
import { ChevronDown, Plus, X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { TEMPO_TERMS, tempoWord, tempoWordText, type TempoUnit } from '@piano/music'
import { Button } from '../../Button'
import { Choice } from '../../Choice'
import { cn } from '../../lib/cn'
import { useHoldToRepeat } from '../../lib/use-hold-to-repeat'
import { Picker } from '../../Picker'
import { PlayButton } from '../../PlayButton'
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from '../../primitives/input-group'
import { Slider } from '../../Slider'
import { Stepper } from '../../Stepper'
import { useTypedNumber } from '../../use-typed-number'
import { MusicSign } from '../MusicSign'

const USUAL_WORDS = TEMPO_TERMS.filter((term) => term.ladder).map(({ text }) => ({
  value: text,
  label: text,
}))
const LONGEST_WORDS = 40
const STEPS = [-10, -1, 1, 10] as const
const RANGE_STEP = 12

export interface TempoValue {
  readonly mark: number
  readonly unit?: TempoUnit
  readonly text?: string | null
  readonly upTo?: number | null
}

interface TempoEnds {
  readonly low: number
  readonly high: number
}

interface TempoBeat extends TempoEnds {
  readonly unit: TempoUnit
}

interface AnyTempo<Value extends TempoValue> extends TempoEnds {
  value: Value
  onChange: (value: Value) => void
  size?: 'small' | 'large'
}

type TempoPickerProps<Value extends TempoValue> = AnyTempo<Value> &
  (
    | { onHear?: never; beats?: never }
    | {
        value: { readonly unit: TempoUnit }
        onHear?: (mark: number) => void
        beats?: readonly TempoBeat[]
      }
  )

const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value))

function within<Value extends TempoValue>(value: Value, { low, high }: TempoEnds): Value {
  const mark = clamp(value.mark, low, high)
  if (value.upTo === undefined || value.upTo === null) return { ...value, mark }
  return { ...value, mark, upTo: mark >= high ? null : clamp(value.upTo, mark + 1, high) }
}

export function TempoPicker<Value extends TempoValue>({
  value,
  low,
  high,
  onChange,
  onHear,
  beats,
  size = 'small',
}: TempoPickerProps<Value>) {
  const { mark, unit, text, upTo } = value
  const change = (next: Value, ends: TempoEnds = { low, high }) => onChange(within(next, ends))
  const setMark = (next: number) => change({ ...value, mark: next })
  return (
    <div className="flex w-full flex-col gap-3">
      {text === undefined ? null : (
        <Words text={text} onChange={(next) => change({ ...value, text: next })} />
      )}
      {unit === undefined ? (
        <TempoName mark={mark} />
      ) : (
        <div className="flex items-center gap-2">
          <Beat
            unit={unit}
            beats={beats}
            onChange={(next) => change({ ...value, unit: next.unit }, next)}
          />
          {onHear ? <Hear onHear={() => onHear(mark)} /> : null}
        </div>
      )}
      <Mark mark={mark} low={low} high={high} size={size} onChange={setMark} />
      {unit === undefined ? <Range mark={mark} low={low} high={high} onChange={setMark} /> : null}
      {upTo === undefined ? null : (
        <UpTo
          mark={mark}
          upTo={upTo}
          high={high}
          onChange={(next) => change({ ...value, upTo: next })}
        />
      )}
    </div>
  )
}

function TempoName({ mark }: { mark: number }) {
  const { t } = useTranslation('music')
  return (
    <p className="text-center text-sm/tight text-muted-foreground">
      {tempoWordText(tempoWord(mark))} · {t('tempoPicker.unit')}
    </p>
  )
}

function Hear({ onHear }: { onHear: () => void }) {
  const { t } = useTranslation('music')
  return <PlayButton label={t('tempoPicker.hear')} playing={false} onPlay={onHear} />
}

function Words({
  text,
  onChange,
}: {
  text: string | null
  onChange: (text: string | null) => void
}) {
  const { t } = useTranslation('music')
  return (
    <InputGroup>
      <InputGroupInput
        aria-label={t('tempoPicker.text')}
        placeholder={t('tempoPicker.text')}
        value={text ?? ''}
        maxLength={LONGEST_WORDS}
        onChange={(event) => onChange(event.target.value || null)}
      />
      <InputGroupAddon align="inline-end">
        <Picker<string>
          label={t('tempoPicker.usual')}
          align="end"
          trigger={
            <InputGroupButton aria-label={t('tempoPicker.usual')} size="icon">
              <ChevronDown aria-hidden />
            </InputGroupButton>
          }
          value={text ?? ''}
          options={USUAL_WORDS}
          onChange={onChange}
        />
      </InputGroupAddon>
    </InputGroup>
  )
}

function Beat({
  unit,
  beats,
  onChange,
}: {
  unit: TempoUnit
  beats: readonly TempoBeat[] | undefined
  onChange: (beat: TempoBeat) => void
}) {
  const { t } = useTranslation('music')
  if (!beats)
    return (
      <p className="flex-1 text-base">
        <MusicSign sign={{ note: unit }} em={24} /> =
      </p>
    )
  return (
    <Choice
      look="segments"
      label={t('tempoPicker.beat')}
      value={unit}
      options={beats.map(({ unit: each }) => ({
        value: each,
        label: t(`tempoPicker.units.${each}`),
        face: <MusicSign sign={{ note: each }} em={20} />,
      }))}
      onChange={(next) => {
        const beat = beats.find((each) => each.unit === next)
        if (beat) onChange(beat)
      }}
      className="min-w-0 flex-1"
    />
  )
}

const HELD_EVERY_MS = { ones: 80, tens: 200 } as const

function TempoStep({ by, ended, onStep }: { by: number; ended: boolean; onStep: () => void }) {
  const { t } = useTranslation('music')
  const size = Math.abs(by)
  const press = useHoldToRepeat(onStep, size > 1 ? HELD_EVERY_MS.tens : HELD_EVERY_MS.ones, ended)
  return (
    <Button
      {...press}
      tone="quiet"
      label={t(by < 0 ? 'tempoPicker.slowerBy' : 'tempoPicker.fasterBy', { step: size })}
      disabled={ended}
      className="w-13 min-w-9 shrink px-0 tabular-nums large-text:w-auto large-text:flex-1"
    >
      {by < 0 ? `−${size}` : `+${size}`}
    </Button>
  )
}

function Mark({
  mark,
  low,
  high,
  size,
  onChange,
}: {
  mark: number
  low: number
  high: number
  size: 'small' | 'large'
  onChange: (mark: number) => void
}) {
  const { t } = useTranslation('music')
  const { field, input, keep } = useTypedNumber({ value: mark, min: low, max: high, onChange })
  const step = (by: number) => (
    <TempoStep
      key={by}
      by={by}
      ended={by < 0 ? mark <= low : mark >= high}
      onStep={() => keep(mark + by)}
    />
  )
  return (
    <NumberField.Root {...field}>
      <NumberField.Group
        aria-label={t('tempoPicker.tempo')}
        className="flex w-full items-center justify-between gap-2 narrow-phone:gap-1 large-text:flex-wrap"
      >
        {STEPS.slice(0, 2).map(step)}
        <NumberField.Input
          aria-label={t('tempoPicker.tempo')}
          {...input}
          className={cn(
            'w-[2em] shrink-0 rounded-control bg-transparent text-center font-semibold tracking-figures tabular-nums reacts large-text:order-first large-text:basis-full',
            size === 'large'
              ? 'text-[4.5rem]/tight narrow-phone:text-[3.75rem]/tight lg:text-[7.5rem]/tight'
              : 'text-4xl/tight',
          )}
        />
        {STEPS.slice(2).map(step)}
      </NumberField.Group>
    </NumberField.Root>
  )
}

function Range({
  mark,
  low,
  high,
  onChange,
}: {
  mark: number
  low: number
  high: number
  onChange: (mark: number) => void
}) {
  const { t } = useTranslation('music')
  return (
    <Slider
      layout="beside"
      label={t('tempoPicker.tempo')}
      start={low}
      end={high}
      value={mark}
      min={low}
      max={high}
      onChange={onChange}
    />
  )
}

function UpTo({
  mark,
  upTo,
  high,
  onChange,
}: {
  mark: number
  upTo: number | null
  high: number
  onChange: (upTo: number | null) => void
}) {
  const { t } = useTranslation('music')
  if (upTo === null)
    return (
      <Button
        tone="link"
        icon={Plus}
        disabled={mark >= high}
        className="self-start"
        onClick={() => onChange(Math.min(high, mark + RANGE_STEP))}
      >
        {t('tempoPicker.addRange')}
      </Button>
    )
  return (
    <div className="flex min-h-11 items-center gap-2 large-text:flex-wrap">
      <span aria-hidden className="min-w-0 flex-1 text-sm">
        {t('tempoPicker.upTo')}
      </span>
      <Stepper
        value={upTo}
        min={mark + 1}
        max={high}
        label={t('tempoPicker.upTo')}
        onChange={onChange}
        decrease={t('tempoPicker.slower')}
        increase={t('tempoPicker.faster')}
      />
      <Button
        tone="ghost"
        icon={X}
        label={t('tempoPicker.clearRange')}
        onClick={() => onChange(null)}
      />
    </div>
  )
}
