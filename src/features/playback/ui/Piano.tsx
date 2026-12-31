import { useMemo, useState } from 'react'
import { useSettingsStoreApi } from '@/entities/settings'
import { useSoundingKeys } from '@/shared/lib/services'
import {
  isBlackKey,
  keyboardRange,
  MIDDLE_C,
  MIDDLE_OCTAVES,
  midi,
  rangeOf,
  type KeyRange,
  type KeysAround,
  type Midi,
} from '@piano/music'
import { ScreenFooter } from '@piano/ui'
import { cn, LANDSCAPE_PHONE, LAPTOP, useMediaQuery } from '@piano/ui/lib'
import { PianoKeyboard, type KeyMarks, type PlayedMusic } from '@piano/ui/music'
import { setKeyboard } from '../set-keyboard'
import { useDrawnPiano } from '../model/use-drawn-piano'
import { useFoldKeys } from '../model/use-fold-keys'
import { useLiveKeys, type LiveKeysOptions } from '../model/use-live-keys'

interface PianoProps extends Pick<LiveKeysOptions, 'onKeyPress' | 'typing'> {
  readonly place?: 'page' | 'panel' | 'dock' | 'example'
  readonly range?: KeyRange | KeysAround | undefined
  readonly keys?: readonly Midi[] | undefined
  readonly marks?: KeyMarks | undefined
  readonly selected?: ReadonlySet<Midi> | undefined
  readonly wrong?: ReadonlySet<Midi> | undefined
  readonly music?: PlayedMusic
  readonly sounding?: ReadonlySet<Midi> | undefined
  readonly names?: 'chosen' | 'c' | 'none'
  readonly height?: number | undefined
  readonly className?: string
}

type PlacedPiano = Omit<PianoProps, 'place'>

interface KeysProps extends Omit<PlacedPiano, 'range' | 'className'> {
  readonly range: KeyRange
  readonly heard?: 'struck' | 'sounding'
  readonly asChosen?: boolean
  readonly leastKeyPx?: number
}

const NOTHING: ReadonlySet<Midi> = new Set()

const HEIGHT = {
  '2d': { phone: 150, phoneSideways: 104, laptop: 180 },
  '3d': { phone: 220, phoneSideways: 156, laptop: 286 },
  example: { phone: 101, laptop: 155 },
} as const
const LEAST_KEY_PX = { played: 26, bothHands: 20, shown: 16 } as const
const EXAMPLE_SPAN = { phone: 16, laptop: 35 } as const

const askedKeys = (marks: KeyMarks | undefined): readonly Midi[] =>
  [...(marks ?? [])].flatMap(([key, { state }]) => (state === 'pedal' ? [] : [key]))

export function Piano({ place, ...piano }: PianoProps) {
  switch (place) {
    case 'page':
      return <PagePiano {...piano} />
    case 'dock':
      return <DockPiano {...piano} />
    case 'example':
      return <ExamplePiano {...piano} />
    default:
      return <PlainPiano {...piano} asChosen={place === 'panel'} />
  }
}

function Keys({
  range,
  keys,
  marks,
  selected,
  wrong,
  music,
  sounding,
  onKeyPress,
  typing,
  names = 'chosen',
  height,
  heard: hears = 'sounding',
  asChosen = false,
  leastKeyPx = LEAST_KEY_PX.played,
}: KeysProps) {
  const store = useSettingsStoreApi()
  const chosen = useDrawnPiano()
  const heard = useSoundingKeys(hears)
  const view = asChosen ? chosen.view : '2d'
  const asked = useMemo(() => rangeOf(keys ?? askedKeys(marks)), [keys, marks])
  const live = useLiveKeys({
    sounding: sounding ?? (music && view === '3d' ? NOTHING : heard),
    onKeyPress,
    typing,
    shows: asked,
  })
  const { namedKeys } = chosen
  return (
    <PianoKeyboard
      view={
        view === '3d'
          ? {
              kind: '3d',
              angle: chosen.angle,
              music,
              onFlat: () => setKeyboard(store, { view: '2d' }),
            }
          : { kind: '2d', shows: live.shows, leastKeyPx }
      }
      hands={asChosen && chosen.hands}
      namedKeys={names === 'chosen' || namedKeys === 'none' ? namedKeys : names}
      fits={range}
      marks={marks}
      selected={selected}
      wrong={wrong}
      down={live.down}
      letters={live.letters}
      height={height}
      onKeyPress={(key) => live.play(key)}
      onKeyRelease={live.letGo}
    />
  )
}

const isFixed = (range: PianoProps['range']): range is KeyRange =>
  range !== undefined && 'from' in range

function useShownRange(range: PianoProps['range'], keys: readonly Midi[]) {
  const size: 'phone' | 'laptop' = useMediaQuery(LAPTOP) ? 'laptop' : 'phone'
  const fixed = isFixed(range)
  const wanted = keyboardRange(keys, fixed ? range : (range?.[size] ?? MIDDLE_OCTAVES))
  const [widest, setWidest] = useState(wanted)
  const grown: KeyRange = {
    from: wanted.from < widest.from ? wanted.from : widest.from,
    to: wanted.to > widest.to ? wanted.to : widest.to,
  }
  if (grown.from !== widest.from || grown.to !== widest.to) setWidest(grown)
  return { range: fixed ? range : grown, size }
}

function PlainPiano({ range, className, ...piano }: PlacedPiano & { asChosen: boolean }) {
  const shown = useShownRange(range, piano.keys ?? askedKeys(piano.marks))
  const keys = <Keys {...piano} range={shown.range} />
  return className ? <div className={className}>{keys}</div> : keys
}

function useKeptInView({ keys, marks, selected }: PlacedPiano) {
  const all = keys ?? askedKeys(marks)
  const [opened] = useState(all)
  const asked = selected ? all.filter((key) => !selected.has(key)) : all
  return { all, asked: asked.length > 0 ? asked : opened }
}

function PagePiano({ range, height, className, ...piano }: PlacedPiano) {
  const { folded } = useFoldKeys(piano.onKeyPress ? 'playing' : 'reading')
  const { view } = useDrawnPiano()
  const sideways = useMediaQuery(LANDSCAPE_PHONE)
  const { all, asked } = useKeptInView(piano)
  const shown = useShownRange(range, all)
  if (folded) return null
  return (
    <div
      className={cn(
        'vt-keys print:hidden -mx-gutter landscape-phone:mr-beside-page-toolbar',
        className,
      )}
    >
      <Keys
        {...piano}
        asChosen
        leastKeyPx={LEAST_KEY_PX[piano.onKeyPress ? 'played' : 'shown']}
        heard="struck"
        keys={asked}
        range={
          view === '2d' && isFixed(range)
            ? keyboardRange([range.from, range.to], MIDDLE_OCTAVES)
            : shown.range
        }
        height={height ?? HEIGHT[view][sideways ? 'phoneSideways' : shown.size]}
      />
    </div>
  )
}

function DockPiano({ range, height, className, ...piano }: PlacedPiano) {
  const { all, asked } = useKeptInView(piano)
  const shown = useShownRange(range, all)
  return (
    <ScreenFooter bleed className={cn('vt-keys', className)}>
      <Keys
        {...piano}
        leastKeyPx={LEAST_KEY_PX.bothHands}
        heard="struck"
        keys={asked}
        range={shown.range}
        height={height ?? HEIGHT['2d'][shown.size]}
      />
    </ScreenFooter>
  )
}

function ExamplePiano({ range, keys, className, ...piano }: PlacedPiano) {
  const laptop = useMediaQuery(LAPTOP)
  const size = laptop ? 'laptop' : 'phone'
  const own = isFixed(range) ? range : range?.[size]
  const spanned = own ?? rangeOf(keys ?? askedKeys(piano.marks))
  const lowest = spanned?.from ?? MIDDLE_C
  const highest = spanned?.to ?? MIDDLE_C
  const low = isBlackKey(lowest) ? lowest - 1 : lowest
  const high = isBlackKey(highest) ? highest + 1 : highest
  const beside = Math.max(0, Math.ceil((EXAMPLE_SPAN.laptop - (high - low)) / 2))
  return (
    <div className={cn('overflow-hidden rounded-card bg-ink', className)}>
      <Keys
        {...piano}
        range={{
          from: midi(laptop ? low - beside : low),
          to: midi(laptop ? high + beside : Math.max(high, low + EXAMPLE_SPAN.phone)),
        }}
        keys={spanned ? [midi(low), midi(high)] : []}
        leastKeyPx={LEAST_KEY_PX[piano.onKeyPress ? 'played' : 'shown']}
        sounding={NOTHING}
        typing="off"
        height={piano.height ?? HEIGHT.example[size]}
      />
    </div>
  )
}
