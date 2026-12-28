import { OptionPicture, usePitchName } from '@piano/ui/music'
import { Link } from '@tanstack/react-router'
import { selectKeyboard, useSettings, useSettingsStoreApi } from '@/entities/settings'
import { setKeyboard } from '../set-keyboard'
import { CHORD_LABELS, type ChordLabels, NAMED_KEYS } from '@piano/ui/lib'
import { type Midi } from '@piano/music'
import { useFoldKeys, type KeysScreen } from '../model/use-fold-keys'
import { useMidiSummary } from '../use-midi-summary'
import { KeyStrip } from './KeyStrip'
import { useTranslation } from 'react-i18next'
import { Button, Choice, Group, KeysIcon, Picker, Row, Sheet } from '@piano/ui'

const BLOCK = 'flex flex-col gap-2 rounded-control bg-card px-4 pt-3 pb-4 ring-1 ring-border'

type PianoShown = 'hands' | 'keys'

interface HandsShown {
  readonly shown: boolean
  readonly onShown: (shown: boolean) => void
  readonly onKeys?: {
    readonly shown: boolean
    readonly onShown: (shown: boolean) => void
  }
}

interface RangeShown<R extends string> {
  readonly value: R
  readonly options: readonly { readonly value: R; readonly label: string }[]
  readonly low: Midi
  readonly high: Midi
  readonly onChange: (range: R) => void
  readonly move?: { readonly whites: number; readonly onMove: (from: Midi) => void }
}

export function KeyboardSettings<R extends string>({
  screen = 'reading',
  hands,
  labels,
  range,
}: {
  screen?: KeysScreen
  hands?: HandsShown
  labels?: { readonly value: ChordLabels; readonly onChange: (labels: ChordLabels) => void }
  range?: RangeShown<R>
}) {
  const { t } = useTranslation(['player', 'common'])
  const nameOf = usePitchName()
  const store = useSettingsStoreApi()
  const named = useSettings((state) => selectKeyboard(state).namedKeys !== 'none')
  const { folded, fold } = useFoldKeys(screen)
  const keys = !folded
  const midi = useMidiSummary()
  const view: PianoShown = hands?.shown ? 'hands' : 'keys'
  const body = (
    <div className="flex flex-col gap-2">
      <Group>
        <Row
          as="switch"
          title={t('pianoSheet.show')}
          checked={keys}
          onCheckedChange={(shown) => fold(!shown)}
        />
      </Group>
      {hands ? (
        <Choice
          look="cards"
          label={t('pianoSheet.view')}
          value={view}
          disabled={!keys}
          options={[
            {
              value: 'hands',
              label: t('pianoSheet.hands'),
              icon: <OptionPicture of="hands" />,
              more: hands.onKeys ? (
                <Row
                  as="switch"
                  title={t('pianoSheet.handsOnKeys')}
                  checked={hands.onKeys.shown}
                  onCheckedChange={hands.onKeys.onShown}
                />
              ) : undefined,
            },
            { value: 'keys', label: t('pianoSheet.keys'), icon: <OptionPicture of="keys" /> },
          ]}
          onChange={(next) => hands.onShown(next === 'hands')}
        />
      ) : null}
      {range ? (
        <div className={`${BLOCK} ${keys ? '' : 'pointer-events-none opacity-45'}`}>
          <div className="flex items-center justify-between gap-3">
            <span className="text-base text-foreground">{t('pianoSheet.range')}</span>
            <span className="text-sm text-muted-foreground tabular-nums">
              {nameOf(range.low)} – {nameOf(range.high)}
            </span>
          </div>
          <KeyStrip
            low={range.low}
            high={range.high}
            label={t('pianoSheet.rangeShown', {
              from: nameOf(range.low),
              to: nameOf(range.high),
            })}
            {...(range.move ? { move: range.move } : {})}
          />
          <Choice
            label={t('pianoSheet.range')}
            value={range.value}
            options={range.options}
            onChange={range.onChange}
          />
        </div>
      ) : null}
      {labels ? (
        <div className={`${BLOCK} ${keys ? '' : 'pointer-events-none opacity-45'}`}>
          <span className="text-base text-foreground">{t('pianoSheet.labels')}</span>
          <Choice
            label={t('pianoSheet.labels')}
            value={labels.value}
            options={CHORD_LABELS.map((each) => ({
              value: each,
              label: t(`pianoSheet.label.${each}`),
            }))}
            onChange={labels.onChange}
          />
        </div>
      ) : (
        <div
          data-setting="keyboard.namedKeys"
          className={`${BLOCK} ${keys ? '' : 'pointer-events-none opacity-45'}`}
        >
          <span className="text-base text-foreground">{t('pianoSheet.labels')}</span>
          <Choice
            label={t('pianoSheet.labels')}
            value={named ? 'names' : 'none'}
            options={(['names', 'none'] as const).map((each) => ({
              value: each,
              label: t(`pianoSheet.label.${each}`),
            }))}
            onChange={(each) => setKeyboard(store, { namedKeys: each === 'names' ? 'c' : 'none' })}
          />
        </div>
      )}
      <Group>
        <Row
          as="link"
          title={t('pianoSheet.midi')}
          value={midi}
          render={<Link to="/settings/connect-piano" />}
        />
      </Group>
    </div>
  )
  return (
    <Sheet
      laptop="side"
      title={t('pianoSheet.title')}
      button={<Button icon={KeysIcon} label={t('pianoSheet.title')} />}
    >
      {body}
    </Sheet>
  )
}

export type PianoKeysShown = PianoShown | 'off'

const SHOWN = ['hands', 'keys', 'off'] as const

export function PianoKeysSettings({
  shown,
  onShown,
  surface = 'sheet',
}: {
  shown: PianoKeysShown
  onShown: (shown: PianoKeysShown) => void
  surface?: 'sheet' | 'band'
}) {
  const { t } = useTranslation(['player', 'common'])
  const store = useSettingsStoreApi()
  const { namedKeys } = useSettings(selectKeyboard)
  const views = SHOWN.map((each) => ({
    value: each,
    label: t(`common:keyboardTools.short.${each}`),
  }))
  const names = NAMED_KEYS.map((each) => ({ value: each, label: t(`pianoSheet.named.${each}`) }))
  const setNames = (each: (typeof NAMED_KEYS)[number]) => setKeyboard(store, { namedKeys: each })
  if (surface === 'sheet')
    return (
      <Group label={t('common:pianoKeys')}>
        <Choice<PianoKeysShown>
          field="under"
          label={t('pianoSheet.piano')}
          value={shown}
          options={views}
          onChange={onShown}
        />
        <Choice
          field="under"
          label={t('pianoSheet.labels')}
          setting="keyboard.namedKeys"
          value={namedKeys}
          options={names}
          onChange={setNames}
        />
      </Group>
    )
  return (
    <Group surface="band" label={t('common:pianoKeys')}>
      <Row
        as="static"
        title={t('pianoSheet.piano')}
        control={
          <Picker<PianoKeysShown>
            look="quiet"
            align="end"
            label={t('pianoSheet.piano')}
            value={shown}
            options={views}
            onChange={onShown}
          />
        }
      />
      <Row
        as="static"
        title={t('pianoSheet.labels')}
        setting="keyboard.namedKeys"
        control={
          <Picker
            look="quiet"
            align="end"
            label={t('pianoSheet.labels')}
            value={namedKeys}
            options={names}
            onChange={setNames}
          />
        }
      />
    </Group>
  )
}
