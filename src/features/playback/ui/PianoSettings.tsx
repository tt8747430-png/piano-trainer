import { Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { selectKeyboard, useSettings, useSettingsStoreApi } from '@/entities/settings'
import type { Midi } from '@piano/music'
import {
  Button,
  Choice,
  Group,
  KeysIcon,
  Picker,
  Row,
  Sheet,
  SheetContent,
  SheetTrigger,
  type Option,
} from '@piano/ui'
import {
  CAMERA_ANGLES,
  CHORD_LABELS,
  LAPTOP,
  NAMED_KEYS,
  PIANO_VIEWS,
  useMediaQuery,
  type ChordLabels,
  type PianoView,
} from '@piano/ui/lib'
import { draws3D, usePitchName } from '@piano/ui/music'
import { useFoldKeys, type KeysScreen } from '../model/use-fold-keys'
import { setKeyboard } from '../set-keyboard'
import { useMidiSummary } from '../use-midi-summary'
import { KeyStrip } from './KeyStrip'

interface Labels {
  readonly value: ChordLabels
  readonly onChange: (labels: ChordLabels) => void
}

interface Range<R extends string> {
  readonly value: R
  readonly options: readonly { readonly value: R; readonly label: string }[]
  readonly onChange: (range: R) => void
}

interface ShownRange<R extends string> extends Range<R> {
  readonly low: Midi
  readonly high: Midi
  readonly move?: { readonly whites: number; readonly onMove: (from: Midi) => void }
}

type Surface = 'sheet' | 'band'

interface PianoSettingsProps<R extends string> {
  readonly shown: boolean
  readonly onShown: (shown: boolean) => void
  readonly hands?: boolean
  readonly labels?: Labels | undefined
  readonly range?: Range<R> | undefined
  readonly surface?: Surface
}

export function PianoSettings<R extends string>({
  shown,
  onShown,
  hands: hasHands = true,
  labels,
  range,
  surface = 'sheet',
}: PianoSettingsProps<R>) {
  const { t } = useTranslation(['player', 'common'])
  const store = useSettingsStoreApi()
  const { view, hands, angle, namedKeys } = useSettings(selectKeyboard)
  const drawn = draws3D() ? view : '2d'
  const views: readonly Option<PianoView | 'off'>[] = [...PIANO_VIEWS, 'off' as const].map(
    (each) => ({
      value: each,
      label: t(`pianoSheet.views.${each}`),
      ...(each === '3d' && !draws3D() ? { reason: t('pianoSheet.no3d') } : {}),
    }),
  )
  return (
    <Group surface={surface === 'band' ? 'band' : 'card'} label={t('common:pianoKeys')}>
      <OneOf
        surface={surface}
        label={t('pianoSheet.piano')}
        setting="keyboard.view"
        value={shown ? drawn : 'off'}
        options={views}
        onChange={(next) => {
          if (next !== 'off') setKeyboard(store, { view: next })
          if (shown !== (next !== 'off')) onShown(next !== 'off')
        }}
      />
      {shown && hasHands ? (
        <Row
          as="switch"
          title={t('pianoSheet.hands')}
          note={t(`pianoSheet.handsNote.${drawn}`)}
          setting="keyboard.hands"
          checked={hands}
          onCheckedChange={(on) => setKeyboard(store, { hands: on })}
        />
      ) : null}
      {shown && drawn === '3d' ? (
        <OneOf
          surface={surface}
          label={t('pianoSheet.angle')}
          setting="keyboard.angle"
          value={angle}
          options={CAMERA_ANGLES.map((each) => ({
            value: each,
            label: t(`pianoSheet.angles.${each}`),
          }))}
          onChange={(next) => setKeyboard(store, { angle: next })}
        />
      ) : null}
      {!shown ? null : labels ? (
        <OneOf
          surface={surface}
          label={t('pianoSheet.labels')}
          value={labels.value}
          options={CHORD_LABELS.map((each) => ({
            value: each,
            label: t(`pianoSheet.label.${each}`),
          }))}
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
          onChange={(each) => setKeyboard(store, { namedKeys: each })}
        />
      )}
      {shown && range ? (
        <OneOf surface={surface} label={t('pianoSheet.range')} {...range} />
      ) : null}
    </Group>
  )
}

export function PianoBarButton<R extends string>({
  open,
  onOpenChange,
  className,
  ...settings
}: PianoSettingsProps<R> & {
  open?: boolean
  onOpenChange?: (open: boolean) => void
  className?: string | undefined
}) {
  const { t } = useTranslation('common')
  const surface = useMediaQuery(LAPTOP) ? 'band' : 'sheet'
  return (
    <Sheet
      width="w-80"
      align="start"
      laptop="popover"
      {...(open === undefined ? {} : { open })}
      {...(onOpenChange ? { onOpenChange } : {})}
    >
      <SheetTrigger
        render={
          <Button
            icon={KeysIcon}
            label={t('pianoKeys')}
            className={className}
            pressed={settings.shown}
            aria-haspopup="dialog"
          />
        }
      />
      <SheetContent title={t('pianoKeys')}>
        <PianoSettings {...settings} surface={surface} />
      </SheetContent>
    </Sheet>
  )
}

function OneOf<Value extends string>({
  surface,
  label,
  setting,
  value,
  options,
  onChange,
}: {
  surface: Surface
  label: string
  setting?: string
  value: Value
  options: readonly Option<Value>[]
  onChange: (value: Value) => void
}) {
  const choice = { label, value, options, onChange }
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
  hands?: boolean
  labels?: Labels
  range?: ShownRange<R>
}) {
  const { t } = useTranslation('player')
  const { folded, fold } = useFoldKeys(screen)
  const midi = useMidiSummary()
  return (
    <Sheet
      laptop="side"
      title={t('pianoSheet.title')}
      button={<Button icon={KeysIcon} label={t('pianoSheet.title')} />}
    >
      <div className="flex flex-col gap-4">
        <PianoSettings
          shown={!folded}
          onShown={(shown) => fold(!shown)}
          {...(hands === undefined ? {} : { hands })}
          labels={labels}
        />
        {range && !folded ? <RangeSettings {...range} /> : null}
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
}: ShownRange<R>) {
  const { t } = useTranslation('player')
  const nameOf = usePitchName()
  return (
    <Group>
      <Choice
        field="under"
        label={t('pianoSheet.range')}
        value={value}
        options={options}
        onChange={onChange}
      />
      <div className="flex flex-col gap-2 px-4 py-3">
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
