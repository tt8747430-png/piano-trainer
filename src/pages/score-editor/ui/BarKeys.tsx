import { useTranslation } from 'react-i18next'
import { useShallow } from 'zustand/react/shallow'
import { ChevronDown, LocateFixed } from 'lucide-react'
import {
  barLength,
  barNumber,
  numberChanged,
  canFillSlashes,
  canRealizeChords,
  canNameChords,
  canResetPositions,
  canEditOssia,
  type OssiaEdit,
  chosenBars,
  emptyTrailingBars,
  linesIn,
  linesScope,
  REPEAT_BAR_CHOICES,
  startsLine,
  type BarMarkChoice,
} from '@/features/score-editor'
import { useEditorState, useScoreEditorContext } from '../model/editor-context'
import { BarIcon, type BarKeyEdit } from './palette-icons'
import type { Tool } from '../model/shortcuts'
import { PaletteKey } from './palette-keys'
import { BAR_NUMBERS } from '@/shared/lib/music'
import { Stepper } from '@/shared/ui'
import { Popover, PopoverContent, PopoverTrigger } from '@/shared/ui/primitives/popover'

const EDIT_KEYS: readonly BarKeyEdit[] = ['insertBefore', 'insert', 'delete', 'split', 'join']

const BAR_TOOLS: Readonly<Partial<Record<BarKeyEdit, Tool>>> = {
  insert: 'barAfter',
  delete: 'barDelete',
  newLine: 'newLine',
}

export function BarKeys() {
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  const broken = useEditorState((state) => startsLine(state.draft, chosenBars(state).from))
  const slashable = useEditorState(canFillSlashes)
  const realizable = useEditorState(canRealizeChords)
  const nameable = useEditorState(canNameChords)
  const placed = useEditorState(canResetPositions)
  const ossiaOpen = useEditorState(
    useShallow((state): Record<OssiaEdit, boolean> => ({
      add: canEditOssia(state, 'add'),
      swap: canEditOssia(state, 'swap'),
      remove: canEditOssia(state, 'remove'),
    })),
  )
  const trailing = useEditorState((state) => emptyTrailingBars(state.draft) !== null)
  const lined = useEditorState((state) => linesIn(state.draft, linesScope(state)))
  const barKey = (edit: BarKeyEdit) => (
    <PaletteKey
      key={edit}
      label={t(`bars.${edit}`)}
      tool={BAR_TOOLS[edit]}
      {...(edit === 'newLine' && { pressed: broken })}
      {...(edit === 'insert' && { span: 'wide' as const })}
      onClick={() => actions.dispatch({ type: 'bars', edit })}
    >
      {edit === 'insert' ? (
        <span aria-hidden className="text-sm font-semibold">
          {t('bars.insertSign')}
        </span>
      ) : edit === 'newLine' ? (
        <span aria-hidden className="text-[1.0625rem] font-semibold">
          ↵
        </span>
      ) : (
        <span aria-hidden className="size-7">
          <BarIcon edit={edit} />
        </span>
      )}
    </PaletteKey>
  )
  return (
    <>
      {EDIT_KEYS.map(barKey)}
      <BarLengthKey />
      <PaletteKey
        label={t('bars.trimEnd')}
        disabled={!trailing}
        reason={t('reason.noEmptyEnd')}
        onClick={() => actions.dispatch({ type: 'bars', edit: 'trimEnd' })}
      >
        <svg
          aria-hidden
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="size-6"
        >
          <path d="M3 6v12 M10 6v12 M21 6v12 M13.5 9.5l5 5 M18.5 9.5l-5 5" />
        </svg>
      </PaletteKey>
      {barKey('newLine')}
      <PaletteKey
        label={t('bars.removeLines')}
        disabled={!lined}
        reason={t('reason.noSystemBreaks')}
        onClick={() => actions.dispatch({ type: 'bars', edit: 'removeLines' })}
      >
        <svg
          aria-hidden
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="size-6"
        >
          <path d="M19 6v5a3 3 0 0 1-3 3H6 M9 11l-3 3 3 3 M4 20L20 4" />
        </svg>
      </PaletteKey>
      <PaletteKey
        label={t('barline.pageBreak')}
        onClick={() => actions.dispatch({ type: 'barMarks', choice: 'pageBreak' })}
      >
        <svg
          aria-hidden
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="size-6"
        >
          <path d="M6 3h8l4 4v14H6z M14 3v4h4" />
          <path d="M15 11v4h-6 M11 13l-2 2 2 2" />
        </svg>
      </PaletteKey>
      <PaletteKey
        label={t('barline.movement')}
        onClick={() => actions.dispatch({ type: 'barMarks', choice: 'movement' })}
      >
        <svg
          aria-hidden
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="size-6"
        >
          <path d="M4 5v14 M8 5v14 M13 12h7 M17 9l3 3-3 3" />
        </svg>
      </PaletteKey>
      <PaletteKey
        label={t('barline.uncounted')}
        onClick={() => actions.dispatch({ type: 'barMarks', choice: 'uncounted' })}
      >
        <svg
          aria-hidden
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="size-6"
        >
          <path d="M3 6 V18 M21 6 V18 M9 9 h3 v7 M9 16 h6 M6 19 L18 5" />
        </svg>
      </PaletteKey>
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
      <PaletteKey
        label={t('fillSlashes')}
        disabled={!slashable}
        reason={t('reason.noEmptyBar')}
        onClick={() => actions.dispatch({ type: 'slashes' })}
      >
        <svg aria-hidden viewBox="0 0 24 24" className="size-6" fill="currentColor">
          <path
            d="M2 6h20v.6H2zM2 9h20v.6H2zM2 12h20v.6H2zM2 15h20v.6H2zM2 18h20v.6H2z"
            opacity=".45"
          />
          <path d="M3 15.5l4-6h2l-4 6zM10 15.5l4-6h2l-4 6zM17 15.5l4-6h1.2l-3.4 6z" />
        </svg>
      </PaletteKey>
      <PaletteKey
        label={t('realizeChords')}
        disabled={!realizable}
        reason={t('reason.noChordSymbols')}
        onClick={() => actions.dispatch({ type: 'realize' })}
      >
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
      </PaletteKey>
      <PaletteKey
        label={t('nameChords')}
        disabled={!nameable}
        reason={t('reason.noChordToName')}
        onClick={() => actions.dispatch({ type: 'nameChords' })}
      >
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
      </PaletteKey>
      <PaletteKey
        label={t('bars.resetPositions')}
        tool="resetPosition"
        disabled={!placed}
        reason={t('reason.nothingMoved')}
        onClick={() => actions.dispatch({ type: 'resetPosition' })}
      >
        <LocateFixed aria-hidden className="size-6" />
      </PaletteKey>
      {OSSIA_KEYS.map(({ edit, label, reason, path }) => (
        <PaletteKey
          key={edit}
          label={t(label)}
          disabled={!ossiaOpen[edit]}
          reason={t(reason)}
          onClick={() => actions.dispatch({ type: 'ossia', edit })}
        >
          <svg
            aria-hidden
            viewBox="0 0 24 24"
            className="size-6"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d={path} />
          </svg>
        </PaletteKey>
      ))}
    </>
  )
}

const OSSIA_KEYS = [
  {
    edit: 'add',
    label: 'bars.ossia',
    reason: 'reason.noOssiaNotes',
    path: 'M3 4h9M3 6.5h9M3 9h9M3 13.5h18M3 16.5h18M3 19.5h18',
  },
  {
    edit: 'swap',
    label: 'bars.ossiaSwap',
    reason: 'reason.noOssia',
    path: 'M3 4h9M3 6.5h9M3 9h9M3 15h12M3 19h12M18.5 4v15M16.5 6l2-2 2 2M16.5 17l2 2 2-2',
  },
  {
    edit: 'remove',
    label: 'bars.ossiaRemove',
    reason: 'reason.noOssia',
    path: 'M3 4h9M3 6.5h9M3 9h9M3 13.5h18M3 16.5h18M3 19.5h18M15 3.5l5 5M20 3.5l-5 5',
  },
] as const satisfies readonly {
  edit: OssiaEdit
  label: string
  reason: string
  path: string
}[]

const MOST_UNITS = 32

function BarLengthKey() {
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  const units = useEditorState(
    (state) => barLength(state.draft, chosenBars(state).from)?.units ?? 4,
  )
  const unit = useEditorState((state) => barLength(state.draft, chosenBars(state).from)?.unit ?? 4)
  const written = useEditorState(
    (state) => barLength(state.draft, chosenBars(state).from)?.written ?? 4,
  )
  const label = t('bars.length')
  return (
    <Popover>
      <PopoverTrigger
        render={
          <PaletteKey label={label} pressed={units !== written}>
            <span aria-hidden className="flex items-center gap-0.5">
              <span className="font-display text-[0.9375rem] leading-none font-semibold tabular-nums">
                {units}/{unit}
              </span>
              <ChevronDown className="size-3.5!" strokeWidth={2.5} />
            </span>
          </PaletteKey>
        }
      />
      <PopoverContent aria-label={label} side="top" className="w-72 max-w-[calc(100vw-2rem)] p-3">
        <div className="flex min-h-11 items-center justify-between gap-3">
          <span className="min-w-0">{label}</span>
          <Stepper
            label={label}
            value={units}
            min={1}
            max={MOST_UNITS}
            onChange={(next) => actions.dispatch({ type: 'barLength', units: next })}
            format={(next) => `${next}/${unit}`}
            decrease={`${label} −`}
            increase={`${label} +`}
          />
        </div>
      </PopoverContent>
    </Popover>
  )
}

function BarNumberKey() {
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  const number = useEditorState((state) => barNumber(state.draft, chosenBars(state).from))
  const changed = useEditorState((state) => numberChanged(state.draft, chosenBars(state).from))
  const label = t('bars.number')
  return (
    <Popover>
      <PopoverTrigger
        render={
          <PaletteKey label={label} pressed={changed}>
            <span aria-hidden className="flex items-center gap-0.5">
              <span className="font-display text-[0.9375rem] leading-none font-semibold tabular-nums">
                {number}
              </span>
              <ChevronDown className="size-3.5!" strokeWidth={2.5} />
            </span>
          </PaletteKey>
        }
      />
      <PopoverContent aria-label={label} side="top" className="w-72 max-w-[calc(100vw-2rem)] p-3">
        <div className="flex min-h-11 items-center justify-between gap-3">
          <span className="min-w-0">{label}</span>
          <Stepper
            label={label}
            value={number}
            min={BAR_NUMBERS.from}
            max={BAR_NUMBERS.to}
            onChange={(next) => actions.dispatch({ type: 'barNumber', number: next })}
            decrease={`${label} −`}
            increase={`${label} +`}
          />
        </div>
      </PopoverContent>
    </Popover>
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
