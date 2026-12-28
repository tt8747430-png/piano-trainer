import { PianoPicture, usePitchName } from '@piano/ui/music'
import { Link } from '@tanstack/react-router'
import { useState, type ReactElement } from 'react'
import { selectKeyboard, useSettings, useSettingsStoreApi } from '@/entities/settings'
import { setKeyboard } from '../set-keyboard'
import { LAPTOP, useMediaQuery, CHORD_LABELS, type ChordLabels, NAMED_KEYS } from '@piano/ui/lib'
import { type Midi } from '@piano/music'
import { KeyStrip } from './KeyStrip'
import { useTranslation } from 'react-i18next'
import { Picker, Group, Choice, Row, Sheet, SheetContent, SheetTrigger } from '@piano/ui'

const BLOCK = 'flex flex-col gap-2 rounded-control bg-card px-4 pt-3 pb-4 ring-1 ring-hairline'

type PianoShown = 'hands' | 'keys'

export function PianoSheet<R extends string>({
  keys,
  hands,
  onKeys,
  onHands,
  trigger,
  anchored = false,
  labels,
  range,
  stage,
  midi,
}: {
  keys: boolean
  onKeys: (shown: boolean) => void
  hands?: boolean
  onHands?: (shown: boolean) => void
  trigger: ReactElement
  anchored?: boolean
  labels?: { readonly value: ChordLabels; readonly onChange: (labels: ChordLabels) => void }
  range?: {
    readonly value: R
    readonly options: readonly { readonly value: R; readonly label: string }[]
    readonly low: Midi
    readonly high: Midi
    readonly onChange: (range: R) => void
    readonly move?: { readonly whites: number; readonly onMove: (from: Midi) => void }
  }
  stage?: {
    readonly handsOnKeys: boolean
    readonly onHandsOnKeys: (shown: boolean) => void
  }
  midi: string
}) {
  const { t } = useTranslation(['player', 'common'])
  const nameOf = usePitchName()
  const [open, setOpen] = useState(false)
  const store = useSettingsStoreApi()
  const named = useSettings((state) => selectKeyboard(state).namedKeys !== 'none')
  const laptop = useMediaQuery(LAPTOP)
  const shown: PianoShown = hands ? 'hands' : 'keys'
  const body = (
    <div className="flex flex-col gap-2">
      <Group>
        <Row as="switch" title={t('pianoSheet.show')} checked={keys} onCheckedChange={onKeys} />
      </Group>
      {onHands ? (
        <Choice
          look="cards"
          label={t('pianoSheet.view')}
          value={shown}
          disabled={!keys}
          options={[
            {
              value: 'hands',
              label: t('pianoSheet.hands'),
              icon: <PianoPicture view="hands" />,
              more: stage ? (
                <Row
                  as="switch"
                  title={t('pianoSheet.handsOnKeys')}
                  checked={stage.handsOnKeys}
                  onCheckedChange={stage.onHandsOnKeys}
                />
              ) : undefined,
            },
            { value: 'keys', label: t('pianoSheet.keys'), icon: <PianoPicture view="keys" /> },
          ]}
          onChange={(next) => onHands(next === 'hands')}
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
  if (laptop && anchored)
    return (
      <Sheet laptop="popover" width="w-95" side="top" open={open} onOpenChange={setOpen}>
        <SheetTrigger render={trigger} />
        <SheetContent title={t('pianoSheet.title')}>{body}</SheetContent>
      </Sheet>
    )
  return (
    <Sheet open={open} onOpenChange={setOpen} laptop="side">
      <SheetTrigger render={trigger} />
      <SheetContent title={t('pianoSheet.title')}>{body}</SheetContent>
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
