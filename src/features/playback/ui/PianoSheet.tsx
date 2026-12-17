import { Link } from '@tanstack/react-router'
import { useState, type ComponentProps, type ReactElement } from 'react'
import { selectKeyboard, useSettings, useSettingsStoreApi } from '@/entities/settings'
import { setKeyboard } from '../set-keyboard'
import {
  CAMERA_ANGLES,
  CHORD_LABELS,
  type CameraAngle,
  type ChordLabels,
  NAMED_KEYS,
  LAPTOP,
  useMediaQuery,
  useOnline,
} from '@/shared/lib'
import { sharpKeyName, type Midi } from '@/shared/lib/music'
import { KeyStrip } from './KeyStrip'
import { useTranslation } from 'react-i18next'
import {
  Picker,
  Group,
  Choice,
  PanelPopover,
  Piano2DPicture,
  Piano3DPicture,
  Row,
  Sheet,
  SheetContent,
  SheetTrigger,
  useOctaveShift,
} from '@/shared/ui'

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
    readonly angle: CameraAngle
    readonly onAngle: (angle: CameraAngle) => void
    readonly handsOnKeys: boolean
    readonly onHandsOnKeys: (shown: boolean) => void
  }
  midi: string
}) {
  const { t } = useTranslation(['player', 'common'])
  const shift = useOctaveShift()
  const [open, setOpen] = useState(false)
  const online = useOnline()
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
              icon: <Piano3DPicture />,
              more: stage ? (
                <>
                  <Row
                    as="static"
                    title={t('pianoSheet.angle')}
                    control={
                      <div className="w-42 flex-none">
                        <Choice
                          label={t('pianoSheet.angle')}
                          value={stage.angle}
                          options={CAMERA_ANGLES.map((each) => ({
                            value: each,
                            label: t(`pianoSheet.angles.${each}`),
                          }))}
                          onChange={stage.onAngle}
                        />
                      </div>
                    }
                  />
                  <Row
                    as="switch"
                    title={t('pianoSheet.handsOnKeys')}
                    checked={stage.handsOnKeys}
                    onCheckedChange={stage.onHandsOnKeys}
                  />
                </>
              ) : undefined,
            },
            { value: 'keys', label: t('pianoSheet.keys'), icon: <Piano2DPicture /> },
          ]}
          onChange={(next) => onHands(next === 'hands')}
        />
      ) : null}
      {range ? (
        <div className={`${BLOCK} ${keys ? '' : 'pointer-events-none opacity-45'}`}>
          <div className="flex items-center justify-between gap-3">
            <span className="text-base text-foreground">{t('pianoSheet.range')}</span>
            <span className="text-sm text-muted-foreground tabular-nums">
              {sharpKeyName(range.low, shift)} – {sharpKeyName(range.high, shift)}
            </span>
          </div>
          <KeyStrip
            low={range.low}
            high={range.high}
            label={t('pianoSheet.rangeShown', {
              from: sharpKeyName(range.low, shift),
              to: sharpKeyName(range.high, shift),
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
          title={t('pianoSheet.sound')}
          value={t('pianoSheet.grand')}
          detail={online ? undefined : t('pianoSheet.offline')}
          render={<Link to="/settings/storage" />}
        />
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
      <PanelPopover
        title={t('pianoSheet.title')}
        open={open}
        onOpenChange={setOpen}
        trigger={trigger}
        side="top"
        sideOffset={12}
        className="w-95"
      >
        {body}
      </PanelPopover>
    )
  return (
    <Sheet open={open} onOpenChange={setOpen} hung="header">
      <SheetTrigger render={trigger} />
      <SheetContent title={t('pianoSheet.title')}>{body}</SheetContent>
    </Sheet>
  )
}

export type PianoKeysShown = PianoShown | 'off'

export function PianoKeysPopover({
  shown,
  onShown,
  ...popover
}: {
  shown: PianoKeysShown
  onShown: (shown: PianoKeysShown) => void
} & Omit<ComponentProps<typeof PanelPopover>, 'title' | 'className' | 'children'>) {
  const { t } = useTranslation(['player', 'common'])
  const store = useSettingsStoreApi()
  const { namedKeys } = useSettings(selectKeyboard)
  const title = t('common:pianoKeys')
  return (
    <PanelPopover title={title} className="w-80" {...popover}>
      <Group surface="band" label={title}>
        <Row
          as="static"
          title={t('pianoSheet.piano')}
          control={
            <>
              <Picker<PianoKeysShown>
                look="quiet"
                align="end"
                label={t('pianoSheet.piano')}
                value={shown}
                options={(['hands', 'keys', 'off'] as const).map((each) => ({
                  value: each,
                  label: t(`common:keyboardTools.short.${each}`),
                }))}
                onChange={onShown}
              />
            </>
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
              options={NAMED_KEYS.map((each) => ({
                value: each,
                label: t(`pianoSheet.named.${each}`),
              }))}
              onChange={(each) => setKeyboard(store, { namedKeys: each })}
            />
          }
        />
      </Group>
    </PanelPopover>
  )
}

export function PianoKeysChoices({
  shown,
  onShown,
}: {
  shown: PianoKeysShown
  onShown: (shown: PianoKeysShown) => void
}) {
  const { t } = useTranslation(['player', 'common'])
  const store = useSettingsStoreApi()
  const { namedKeys } = useSettings(selectKeyboard)
  return (
    <Group label={t('common:pianoKeys')}>
      <Choice<PianoKeysShown>
        field="under"
        label={t('pianoSheet.piano')}
        value={shown}
        options={(['hands', 'keys', 'off'] as const).map((each) => ({
          value: each,
          label: t(`common:keyboardTools.short.${each}`),
        }))}
        onChange={onShown}
      />
      <Choice
        field="under"
        label={t('pianoSheet.labels')}
        setting="keyboard.namedKeys"
        value={namedKeys}
        options={NAMED_KEYS.map((each) => ({
          value: each,
          label: t(`pianoSheet.named.${each}`),
        }))}
        onChange={(each) => setKeyboard(store, { namedKeys: each })}
      />
    </Group>
  )
}
