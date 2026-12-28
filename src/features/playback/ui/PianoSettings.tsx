import type { ReactNode } from 'react'
import { Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { selectKeyboard, useSettings, useSettingsStoreApi } from '@/entities/settings'
import type { Midi } from '@piano/music'
import { Button, Choice, Group, KeysIcon, Picker, Row, Sheet } from '@piano/ui'
import { CHORD_LABELS, cn, NAMED_KEYS, type ChordLabels } from '@piano/ui/lib'
import { usePitchName } from '@piano/ui/music'
import { useFoldKeys, type KeysScreen } from '../model/use-fold-keys'
import { setKeyboard } from '../set-keyboard'
import { useMidiSummary } from '../use-midi-summary'
import { KeyStrip } from './KeyStrip'

export type PianoShown = 'hands' | 'keys' | 'off'

const SHOWN = ['hands', 'keys', 'off'] as const

interface Shown {
  readonly shown: boolean
  readonly onShown: (shown: boolean) => void
}

interface RangeShown<R extends string> {
  readonly value: R
  readonly options: readonly { readonly value: R; readonly label: string }[]
  readonly low: Midi
  readonly high: Midi
  readonly onChange: (range: R) => void
  readonly move?: { readonly whites: number; readonly onMove: (from: Midi) => void }
}

type Surface = 'sheet' | 'band'

export function PianoSettings({
  shown,
  onShown,
  threeD = true,
  labels,
  surface = 'sheet',
  children,
}: {
  shown: PianoShown
  onShown: (shown: PianoShown) => void
  threeD?: boolean
  labels?:
    { readonly value: ChordLabels; readonly onChange: (labels: ChordLabels) => void } | undefined
  surface?: Surface
  children?: ReactNode
}) {
  const { t } = useTranslation(['player', 'common'])
  const store = useSettingsStoreApi()
  const { namedKeys } = useSettings(selectKeyboard)
  const off = shown === 'off'
  return (
    <Group surface={surface === 'band' ? 'band' : 'card'} label={t('common:pianoKeys')}>
      {threeD ? (
        <OneOf
          surface={surface}
          label={t('pianoSheet.piano')}
          value={shown}
          options={SHOWN.map((each) => ({
            value: each,
            label: t(`common:keyboardTools.short.${each}`),
          }))}
          onChange={onShown}
        />
      ) : (
        <Row
          as="switch"
          title={t('pianoSheet.show')}
          checked={!off}
          onCheckedChange={(on) => onShown(on ? 'keys' : 'off')}
        />
      )}
      {children}
      {labels ? (
        <OneOf
          surface={surface}
          label={t('pianoSheet.labels')}
          value={labels.value}
          options={CHORD_LABELS.map((each) => ({
            value: each,
            label: t(`pianoSheet.label.${each}`),
          }))}
          disabled={off}
          onChange={labels.onChange}
        />
      ) : (
        <OneOf
          surface={surface}
          label={t('pianoSheet.labels')}
          setting="keyboard.namedKeys"
          value={namedKeys}
          options={NAMED_KEYS.map((each) => ({
            value: each,
            label: t(`pianoSheet.named.${each}`),
          }))}
          disabled={off}
          onChange={(each) => setKeyboard(store, { namedKeys: each })}
        />
      )}
    </Group>
  )
}

function OneOf<Value extends string>({
  surface,
  label,
  setting,
  value,
  options,
  disabled = false,
  onChange,
}: {
  surface: Surface
  label: string
  setting?: string
  value: Value
  options: readonly { readonly value: Value; readonly label: string }[]
  disabled?: boolean
  onChange: (value: Value) => void
}) {
  const choice = { label, value, options, disabled, onChange }
  const marked = setting === undefined ? {} : { setting }
  return surface === 'sheet' ? (
    <Choice field="under" {...marked} {...choice} />
  ) : (
    <Row
      as="static"
      title={label}
      {...marked}
      control={<Picker look="quiet" align="end" {...choice} />}
    />
  )
}

export function PianoButton<R extends string>({
  screen = 'reading',
  hands,
  labels,
  range,
}: {
  screen?: KeysScreen
  hands?: Shown & { readonly onKeys?: Shown }
  labels?: { readonly value: ChordLabels; readonly onChange: (labels: ChordLabels) => void }
  range?: RangeShown<R>
}) {
  const { t } = useTranslation('player')
  const { folded, fold } = useFoldKeys(screen)
  const midi = useMidiSummary()
  const onShown = (next: PianoShown) => {
    if (folded !== (next === 'off')) fold(next === 'off')
    if (next !== 'off') hands?.onShown(next === 'hands')
  }
  return (
    <Sheet
      laptop="side"
      title={t('pianoSheet.title')}
      button={<Button icon={KeysIcon} label={t('pianoSheet.title')} />}
    >
      <div className="flex flex-col gap-4">
        <PianoSettings
          shown={folded ? 'off' : hands?.shown ? 'hands' : 'keys'}
          onShown={onShown}
          threeD={hands !== undefined}
          labels={labels}
        >
          {hands?.onKeys && hands.shown && !folded ? (
            <Row
              as="switch"
              title={t('pianoSheet.handsOnKeys')}
              checked={hands.onKeys.shown}
              onCheckedChange={hands.onKeys.onShown}
            />
          ) : null}
        </PianoSettings>
        {range ? <RangeSettings {...range} off={folded} /> : null}
        <Group>
          <Row
            as="link"
            title={t('pianoSheet.midi')}
            value={midi}
            render={<Link to="/settings/connect-piano" />}
          />
        </Group>
      </div>
    </Sheet>
  )
}

function RangeSettings<R extends string>({
  value,
  options,
  low,
  high,
  onChange,
  move,
  off,
}: RangeShown<R> & { off: boolean }) {
  const { t } = useTranslation('player')
  const nameOf = usePitchName()
  return (
    <Group>
      <Choice
        field="under"
        label={t('pianoSheet.range')}
        value={value}
        options={options}
        disabled={off}
        onChange={onChange}
      />
      <div className={cn('flex flex-col gap-2 px-4 py-3', off && 'pointer-events-none opacity-50')}>
        <KeyStrip
          low={low}
          high={high}
          label={t('pianoSheet.rangeShown', { from: nameOf(low), to: nameOf(high) })}
          {...(move ? { move } : {})}
        />
        <span className="text-center text-sm text-muted-foreground tabular-nums">
          {nameOf(low)} – {nameOf(high)}
        </span>
      </div>
    </Group>
  )
}
