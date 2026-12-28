import type { ReactNode } from 'react'
import { Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { selectKeyboard, useSettings, useSettingsStoreApi } from '@/entities/settings'
import type { Midi } from '@piano/music'
import { Button, Choice, Group, KeysIcon, Row, Sheet } from '@piano/ui'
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

export function PianoSettings({
  shown,
  onShown,
  threeD = true,
  labels,
  children,
}: {
  shown: PianoShown
  onShown: (shown: PianoShown) => void
  threeD?: boolean
  labels?:
    { readonly value: ChordLabels; readonly onChange: (labels: ChordLabels) => void } | undefined
  children?: ReactNode
}) {
  const { t } = useTranslation(['player', 'common'])
  const store = useSettingsStoreApi()
  const { namedKeys } = useSettings(selectKeyboard)
  const off = shown === 'off'
  return (
    <Group label={t('common:pianoKeys')}>
      {threeD ? (
        <Choice
          field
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
        <Choice
          field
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
        <Choice
          field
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
        field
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
