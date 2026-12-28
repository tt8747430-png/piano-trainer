import { StrokeIcon, Picker, Stepper } from '@piano/ui'
import { use, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { useShallow } from 'zustand/react/shallow'
import { LocateFixed } from 'lucide-react'
import {
  barLength,
  barNumber,
  numberChanged,
  type OssiaEdit,
  chosenBars,
  MOST_BARS,
  REPEAT_BAR_CHOICES,
  type BarMarkChoice,
  type CommandId,
  useEditorState,
  useScoreEditorContext,
} from '@/features/edit-score'
import { barsOf } from '@/entities/piece'
import { BarIcon, type BarKeyEdit } from './palette-icons'
import { CommandKey, KeyGrid, PaletteKey, FoldingPaletteGroup, PopoverKey } from './palette-keys'
import { RecentTools } from './palette-form'
import { BAR_NUMBERS } from '@piano/music'
import { Button } from '@piano/ui/primitives/button'

const EDIT_KEYS: readonly BarKeyEdit[] = ['insertBefore', 'insert', 'delete', 'split', 'join']

const BAR_COMMANDS = {
  insertBefore: 'score/bar-before',
  insert: 'score/bar-after',
  delete: 'score/bar-delete',
  split: 'score/bar-split',
  join: 'score/bar-join',
  systemBreak: 'score/system-break',
  newSection: 'score/new-section',
} as const satisfies Readonly<Record<BarKeyEdit, CommandId>>

const INSERT_PLACES = ['end', 'start', 'before', 'after'] as const
type InsertPlace = (typeof INSERT_PLACES)[number]
const MOST_INSERTED = 100

function InsertBarsForm() {
  const { t } = useTranslation('editor')
  const { actions, store } = useScoreEditorContext()
  const total = useEditorState((state) => barsOf(state.draft).length)
  const room = Math.max(1, Math.min(MOST_INSERTED, MOST_BARS - total))
  const [place, setPlace] = useState<InsertPlace>('end')
  const [count, setCount] = useState(1)
  const wanted = Math.min(count, room)
  if (use(RecentTools) !== null) return null
  const insertBefore = (atStart: boolean) => {
    if (atStart) actions.dispatch({ type: 'place', tick: 0, layer: store.getState().layer })
    actions.dispatch({ type: 'bars', edit: 'insertBefore' })
    if (wanted > 1) actions.dispatch({ type: 'barsBy', count: wanted - 1 })
  }
  const insert = () => {
    if (place === 'end') actions.dispatch({ type: 'barCount', count: total + wanted })
    else if (place === 'after') actions.dispatch({ type: 'barsBy', count: wanted })
    else insertBefore(place === 'start')
  }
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
      <Button variant="quiet" className="lg:h-10" disabled={total >= MOST_BARS} onClick={insert}>
        {t('bars.insertButton')}
      </Button>
    </div>
  )
}

function BarRestKey() {
  return (
    <CommandKey command="score/bar-rest" span="wide">
      <svg aria-hidden viewBox="0 0 24 24" className="size-6" fill="currentColor">
        <path
          d="M2 6h20v.6H2zM2 9h20v.6H2zM2 12h20v.6H2zM2 15h20v.6H2zM2 18h20v.6H2z"
          opacity=".45"
        />
        <rect x="8" y="9" width="8" height="3" />
      </svg>
    </CommandKey>
  )
}

export function BarSections({ after }: { after: ReactNode }) {
  const { t } = useTranslation('editor')
  const insertBars = t('palette.groups.insertBars')
  const barRest = t('palette.groups.insertBarRest')
  const bars = t('palette.groups.barTools')
  return (
    <>
      <FoldingPaletteGroup fold="measures/insert" title={insertBars}>
        <InsertBarsForm />
      </FoldingPaletteGroup>
      <FoldingPaletteGroup fold="measures/rest" title={barRest}>
        <KeyGrid label={barRest}>
          <BarRestKey />
        </KeyGrid>
      </FoldingPaletteGroup>
      <FoldingPaletteGroup fold="measures/tools" title={bars}>
        <KeyGrid label={bars}>
          <BarKeys />
          {after}
        </KeyGrid>
      </FoldingPaletteGroup>
    </>
  )
}

function BarKeys() {
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  const barKey = (edit: BarKeyEdit) => (
    <CommandKey
      key={edit}
      command={BAR_COMMANDS[edit]}
      {...(edit === 'insert' && { span: 'wide' as const })}
    >
      {edit === 'insert' ? (
        <span aria-hidden className="text-sm font-semibold">
          {t('bars.insertSign')}
        </span>
      ) : edit === 'systemBreak' ? (
        <span aria-hidden className="text-[1.0625rem] font-semibold">
          ↵
        </span>
      ) : (
        <span aria-hidden className="size-7">
          <BarIcon edit={edit} />
        </span>
      )}
    </CommandKey>
  )
  return (
    <>
      {EDIT_KEYS.map(barKey)}
      <BarLengthKey />
      <CommandKey command="score/trim-end">
        <StrokeIcon width={1.5}>
          <path d="M3 6v12 M10 6v12 M21 6v12 M13.5 9.5l5 5 M18.5 9.5l-5 5" />
        </StrokeIcon>
      </CommandKey>
      {barKey('systemBreak')}
      <CommandKey command="score/remove-system-breaks">
        <StrokeIcon width={1.5}>
          <path d="M19 6v5a3 3 0 0 1-3 3H6 M9 11l-3 3 3 3 M4 20L20 4" />
        </StrokeIcon>
      </CommandKey>
      <CommandKey command="score/frame-break">
        <StrokeIcon width={1.5}>
          <path d="M6 3h8l4 4v14H6z M14 3v4h4" />
          <path d="M15 11v4h-6 M11 13l-2 2 2 2" />
        </StrokeIcon>
      </CommandKey>
      <CommandKey command="score/movement">
        <StrokeIcon width={1.5}>
          <path d="M4 5v14 M8 5v14 M13 12h7 M17 9l3 3-3 3" />
        </StrokeIcon>
      </CommandKey>
      <CommandKey command="score/uncounted">
        <StrokeIcon width={1.5}>
          <path d="M3 6 V18 M21 6 V18 M9 9 h3 v7 M9 16 h6 M6 19 L18 5" />
        </StrokeIcon>
      </CommandKey>
      <BarNumberKey />
      {barKey('newSection')}
      {REPEAT_BAR_CHOICES.map((choice) => (
        <PaletteKey
          key={choice}
          label={t(`barline.${choice}`)}
          onClick={() => actions.dispatch({ type: 'barMarks', choice })}
        >
          <RepeatBarSign choice={choice} />
        </PaletteKey>
      ))}
      <CommandKey command="score/fill-slashes">
        <svg aria-hidden viewBox="0 0 24 24" className="size-6" fill="currentColor">
          <path
            d="M2 6h20v.6H2zM2 9h20v.6H2zM2 12h20v.6H2zM2 15h20v.6H2zM2 18h20v.6H2z"
            opacity=".45"
          />
          <path d="M3 15.5l4-6h2l-4 6zM10 15.5l4-6h2l-4 6zM17 15.5l4-6h1.2l-3.4 6z" />
        </svg>
      </CommandKey>
      <CommandKey command="score/realize">
        <svg aria-hidden viewBox="0 0 24 24" className="size-6">
          <path
            fill="currentColor"
            d="M7 19.6c-.5-1.1.6-2.4 2.3-3s3.3-.2 3.8.9-.6 2.4-2.3 3-3.3.2-3.8-.9ZM7 14.6c-.5-1.1.6-2.4 2.3-3s3.3-.2 3.8.9-.6 2.4-2.3 3-3.3.2-3.8-.9ZM7 9.6c-.5-1.1.6-2.4 2.3-3s3.3-.2 3.8.9-.6 2.4-2.3 3-3.3.2-3.8-.9Z"
          />
          <path
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            d="M13 18.5V3M18 4.5a2.6 2.6 0 1 0 0 4"
          />
        </svg>
      </CommandKey>
      <CommandKey command="score/name-chords">
        <svg aria-hidden viewBox="0 0 24 24" className="size-6">
          <path
            fill="currentColor"
            d="M4 19.6c-.5-1.1.6-2.4 2.3-3s3.3-.2 3.8.9-.6 2.4-2.3 3-3.3.2-3.8-.9ZM4 14.6c-.5-1.1.6-2.4 2.3-3s3.3-.2 3.8.9-.6 2.4-2.3 3-3.3.2-3.8-.9ZM4 9.6c-.5-1.1.6-2.4 2.3-3s3.3-.2 3.8.9-.6 2.4-2.3 3-3.3.2-3.8-.9Z"
          />
          <path
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M10 18.5V3M18 19V6M14.5 9.5L18 6l3.5 3.5"
          />
        </svg>
      </CommandKey>
      <CommandKey command="score/reset-bar-positions">
        <LocateFixed aria-hidden className="size-6" />
      </CommandKey>
      {OSSIA_KEYS.map(({ edit, path }) => (
        <CommandKey command={`score/ossia-${edit}`} key={edit}>
          <StrokeIcon width={1.5}>
            <path d={path} />
          </StrokeIcon>
        </CommandKey>
      ))}
    </>
  )
}

const OSSIA_KEYS = [
  {
    edit: 'add',
    path: 'M3 4h9M3 6.5h9M3 9h9M3 13.5h18M3 16.5h18M3 19.5h18',
  },
  {
    edit: 'swap',
    path: 'M3 4h9M3 6.5h9M3 9h9M3 15h12M3 19h12M18.5 4v15M16.5 6l2-2 2 2M16.5 17l2 2 2-2',
  },
  {
    edit: 'remove',
    path: 'M3 4h9M3 6.5h9M3 9h9M3 13.5h18M3 16.5h18M3 19.5h18M15 3.5l5 5M20 3.5l-5 5',
  },
] as const satisfies readonly {
  edit: OssiaEdit
  path: string
}[]

const MOST_UNITS = 32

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
        <span className="font-score text-subhead leading-none font-semibold tabular-nums">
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
  const { actions } = useScoreEditorContext()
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
      max={MOST_UNITS}
      format={(next) => `${next}/${unit}`}
      onChange={(next) => actions.dispatch({ type: 'barLength', units: next })}
    />
  )
}

function BarNumberKey() {
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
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
      {choice === 'multiRest' ? (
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
