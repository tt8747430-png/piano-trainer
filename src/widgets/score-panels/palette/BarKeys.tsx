import { Picker, Stepper, Button } from '@piano/ui'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useShallow } from 'zustand/react/shallow'
import {
  barLength,
  barNumber,
  canMarkBars,
  hasBarMark,
  numberChanged,
  chosenBars,
  MOST_BARS,
  INSERT_PLACES,
  REPEAT_BAR_CHOICES,
  type BarMarkChoice,
  type InsertPlace,
  useCommand,
  useEditorState,
  useEditorActions,
} from '@/features/edit-score'
import { barsOf } from '@/entities/piece'
import { hasFinePointer } from '@/shared/lib'
import { SwingKeys } from './MarkKeys'
import {
  CommandKey,
  CommandKeys,
  FoldingPaletteGroup,
  KeyGroup,
  PaletteKey,
  PopoverKey,
} from './palette-keys'
import { RehearsalKey } from './RehearsalKey'
import { BAR_NUMBERS } from '@piano/music'

const MOST_INSERTED = 100

function InsertBarsForm() {
  const { t } = useTranslation('editor')
  const actions = useEditorActions()
  const total = useEditorState((state) => barsOf(state.draft).length)
  const room = Math.max(1, Math.min(MOST_INSERTED, MOST_BARS - total))
  const [place, setPlace] = useState<InsertPlace>('end')
  const [count, setCount] = useState(1)
  const wanted = Math.min(count, room)
  const insert = () => actions.dispatch({ type: 'insertBars', place, count: wanted })
  return (
    <div className="flex flex-col gap-2">
      <Picker
        label={t('bars.insertWhere')}
        value={place}
        options={INSERT_PLACES.map((each) => ({ value: each, label: t(`bars.insertAt.${each}`) }))}
        onChange={setPlace}
      />
      <div className="flex min-h-11 items-center justify-between gap-3 lg:min-h-10">
        <span className="min-w-0">{t('bars.insertCount')}</span>
        <Stepper
          label={t('bars.insertCount')}
          value={wanted}
          min={1}
          max={room}
          onChange={setCount}
          decrease={t('bars.fewerInserted')}
          increase={t('bars.moreInserted')}
        />
      </div>
      <Button
        tone="quiet"
        reason={total >= MOST_BARS ? t('bars.mostReached', { most: MOST_BARS }) : undefined}
        onClick={insert}
      >
        {t('bars.insertButton')}
      </Button>
    </div>
  )
}

function BarRestButton() {
  const { label, state, reason, run } = useCommand('score/bar-rest')
  return (
    <Button
      tone="quiet"
      className="w-full"
      onClick={() => run(hasFinePointer() ? 'pointer' : 'touch')}
      {...(state.enabled ? {} : { reason })}
    >
      {label}
    </Button>
  )
}

export function BarSections() {
  const { t } = useTranslation('editor')
  const insertBars = t('palette.groups.insertBars')
  const barRest = t('palette.groups.insertBarRest')
  const bars = t('palette.groups.barTools')
  return (
    <>
      <FoldingPaletteGroup fold="bars/insert" title={insertBars}>
        <InsertBarsForm />
      </FoldingPaletteGroup>
      <FoldingPaletteGroup fold="bars/rest" title={barRest}>
        <BarRestButton />
      </FoldingPaletteGroup>
      <KeyGroup fold="bars/rehearsal" title={t('palette.groups.rehearsalMarks')}>
        <CommandKey command="score/rehearsal-mark" />
        <RehearsalKey />
      </KeyGroup>
      <KeyGroup fold="bars/tools" title={bars}>
        <BarKeys />
        <SwingKeys />
      </KeyGroup>
    </>
  )
}

function BarKeys() {
  const { t } = useTranslation('editor')
  const actions = useEditorActions()
  const fits = useEditorState(
    useShallow((state) =>
      REPEAT_BAR_CHOICES.map((choice) => canMarkBars(state.draft, chosenBars(state), choice)),
    ),
  )
  const placed = useEditorState(
    useShallow((state) =>
      REPEAT_BAR_CHOICES.map((choice) => hasBarMark(state.draft, chosenBars(state), choice)),
    ),
  )
  return (
    <>
      <CommandKeys
        commands={[
          'score/bar-before',
          'score/bar-after',
          'score/bar-delete',
          'score/bar-split',
          'score/bar-join',
        ]}
      />
      <BarLengthKey />
      <CommandKeys
        commands={[
          'score/trim-end',
          'score/system-break',
          'score/remove-system-breaks',
          'score/frame-break',
          'score/movement',
          'score/uncounted',
        ]}
      />
      <BarNumberKey />
      <CommandKey command="score/new-section" />
      {REPEAT_BAR_CHOICES.map((choice, index) => (
        <PaletteKey
          key={choice}
          label={t(`barline.${choice}`)}
          pressed={placed[index] ?? false}
          reason={
            fits[index]
              ? undefined
              : t(choice === 'multiRest' ? 'reason.joinOneBar' : 'reason.nothingToRepeat')
          }
          onClick={() => actions.dispatch({ type: 'barMarks', choice })}
        >
          <RepeatBarSign choice={choice} />
        </PaletteKey>
      ))}
      <CommandKeys
        commands={[
          'score/fill-slashes',
          'score/realize',
          'score/name-chords',
          'score/reset-bar-positions',
          'score/ossia-add',
          'score/ossia-swap',
          'score/ossia-remove',
          'score/extra-staff-rh-above',
          'score/extra-staff-rh-below',
          'score/extra-staff-lh-above',
          'score/extra-staff-lh-below',
          'score/extra-staff-remove',
        ]}
      />
    </>
  )
}

function StepperKey({
  label,
  pressed,
  value,
  min,
  max,
  format = String,
  onChange,
}: {
  label: string
  pressed: boolean
  value: number
  min: number
  max: number
  format?: (value: number) => string
  onChange: (value: number) => void
}) {
  return (
    <PopoverKey
      label={label}
      pressed={pressed}
      face={
        <span className="font-score text-sm leading-none font-semibold tabular-nums">
          {format(value)}
        </span>
      }
    >
      <div className="flex min-h-11 items-center justify-between gap-3">
        <span className="min-w-0">{label}</span>
        <Stepper
          label={label}
          value={value}
          min={min}
          max={max}
          onChange={onChange}
          format={format}
        />
      </div>
    </PopoverKey>
  )
}

function BarLengthKey() {
  const { t } = useTranslation('editor')
  const actions = useEditorActions()
  const length = useEditorState(
    useShallow((state) => barLength(state.draft, chosenBars(state).from)),
  )
  const units = length?.units ?? 4
  const unit = length?.unit ?? 4
  return (
    <StepperKey
      label={t('bars.length')}
      pressed={units !== (length?.written ?? 4)}
      value={units}
      min={1}
      max={length?.most ?? units}
      format={(next) => `${next}/${unit}`}
      onChange={(next) => actions.dispatch({ type: 'barLength', units: next })}
    />
  )
}

function BarNumberKey() {
  const { t } = useTranslation('editor')
  const actions = useEditorActions()
  const number = useEditorState((state) => barNumber(state.draft, chosenBars(state).from))
  const changed = useEditorState((state) => numberChanged(state.draft, chosenBars(state).from))
  return (
    <StepperKey
      label={t('bars.number')}
      pressed={changed}
      value={number}
      min={BAR_NUMBERS.from}
      max={BAR_NUMBERS.to}
      onChange={(next) => actions.dispatch({ type: 'barNumber', number: next })}
    />
  )
}

function RepeatBarSign({ choice }: { choice: BarMarkChoice }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" fill="currentColor" className="size-6">
      {choice === 'counted' ? (
        <>
          <rect x="3" y="13" width="1.5" height="8" />
          <rect x="11.25" y="13" width="1.5" height="8" />
          <rect x="19.5" y="13" width="1.5" height="8" />
          {[1, 2].map((number) => (
            <text
              key={number}
              x={number * 8}
              y="10.5"
              textAnchor="middle"
              className="font-score text-[9px]"
            >
              {number}
            </text>
          ))}
        </>
      ) : choice === 'multiRest' ? (
        <>
          <rect x="5" y="10.5" width="14" height="4" />
          <rect x="4" y="7.5" width="1.5" height="10" />
          <rect x="18.5" y="7.5" width="1.5" height="10" />
        </>
      ) : (
        <>
          <path
            d={
              choice === 'barRepeat1'
                ? 'M6 18l10-12h2L8 18z'
                : choice === 'barRepeat2'
                  ? 'M3 18l10-12h2L5 18z M8 18l10-12h2L10 18z'
                  : 'M3 20l10-12h2L5 20z M8 20l10-12h2L10 20z'
            }
          />
          <circle
            cx={choice === 'barRepeat1' ? 7.5 : 5}
            cy={choice === 'barRepeat4' ? 10 : 8}
            r="1.6"
          />
          <circle
            cx={choice === 'barRepeat1' ? 16.5 : 19}
            cy={choice === 'barRepeat4' ? 18 : 16}
            r="1.6"
          />
          {choice === 'barRepeat4' ? (
            <path
              d="M13 .8v5M13 .8L9.6 4.6h5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ) : null}
        </>
      )}
    </svg>
  )
}
