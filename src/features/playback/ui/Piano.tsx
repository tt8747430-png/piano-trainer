import { useState, type ComponentProps } from 'react'
import { selectKeyboard, useSettings } from '@/entities/settings'
import { useSoundingKeys } from '@/shared/lib/services'
import {
  isBlackKey,
  keyboardRange,
  MIDDLE_OCTAVES,
  midi,
  rangeOf,
  type KeyRange,
  type KeysAround,
  type Midi,
} from '@piano/music'
import { ScreenFooter } from '@piano/ui'
import { cn, LAPTOP, useMediaQuery } from '@piano/ui/lib'
import { PianoHands, PianoKeyboard, type ShownKeys } from '@piano/ui/music'
import { useFoldKeys, type KeysScreen } from '../model/use-fold-keys'
import { useLiveKeys, type LiveKeysOptions } from '../model/use-live-keys'

type Drawn3D = ComponentProps<typeof PianoHands>

export interface HandsOnPiano extends Pick<
  Drawn3D,
  'notes' | 'angle' | 'onAngle' | 'onShowKeys' | 'handsShown' | 'tags' | 'pressedPaint'
> {
  readonly held?: ReadonlySet<Midi>
  readonly faded?: Drawn3D['faded']
  readonly perSecond?: number
  readonly now?: () => number
  readonly playing?: boolean
}

interface KeysProps
  extends
    Omit<
      ComponentProps<typeof PianoKeyboard>,
      'down' | 'namedKeys' | 'letters' | 'range' | keyof LiveKeysOptions
    >,
    LiveKeysOptions {
  range: KeyRange
  spotlight?: boolean
  namesKeys?: boolean
  sound?: ReadonlySet<Midi> | undefined
}

interface PianoProps extends Omit<KeysProps, 'range'> {
  keys?: readonly Midi[]
  range?: KeyRange | undefined
  least?: KeysAround | undefined
  within?: readonly Midi[] | undefined
  place?: 'page' | 'dock' | 'example'
  screen?: KeysScreen
  hands?: HandsOnPiano | undefined
  className?: string
}

const NOTHING: ReadonlySet<Midi> = new Set()
const NO_KEYS: ShownKeys['keys'] = []
const NO_MARKS: ShownKeys['marks'] = new Map()
const AT_THE_START = () => 0

const KEYS_PX = { phone: 150, laptop: 180 } as const
const HANDS_PX = { phone: 220, laptop: 286 } as const
const EXAMPLE_PX = { phone: 101, laptop: 155 } as const
const EXAMPLE_SPAN = { phone: 16, laptop: 35 } as const
const MIDDLE_C = 60

export function Piano({ place, ...piano }: PianoProps) {
  if (place === 'example') return <ExamplePiano {...piano} />
  if (place) return <ScreenPiano {...piano} place={place} />
  const { keys = NO_KEYS, range = keyboardRange(keys, MIDDLE_OCTAVES), hands, ...rest } = piano
  return hands ? (
    <HandsKeys {...rest} range={range} hands={hands} />
  ) : (
    <Keys {...rest} range={range} />
  )
}

function Keys({
  keyPlays,
  onKeyPress,
  inView,
  spotlight = false,
  spacePedal,
  namesKeys = true,
  sound,
  typable,
  ...keyboard
}: KeysProps) {
  const { namedKeys } = useSettings(selectKeyboard)
  const heard = useSoundingKeys(spotlight ? 'struck' : 'sounding')
  const live = useLiveKeys({
    sounding: sound ?? heard,
    keyPlays,
    onKeyPress,
    inView,
    ...(spacePedal === undefined ? {} : { spacePedal }),
    ...(typable === undefined ? {} : { typable }),
  })
  return (
    <PianoKeyboard
      {...keyboard}
      namedKeys={namesKeys || namedKeys === 'none' ? namedKeys : 'c'}
      inView={live.inView}
      down={live.down}
      letters={live.letters}
      keyPlays={keyPlays}
      onKeyPress={(key) => live.play(key)}
      onKeyRelease={live.letGo}
    />
  )
}

function HandsKeys({
  hands: {
    held = NOTHING,
    faded = null,
    perSecond = 1,
    now = AT_THE_START,
    playing = false,
    ...hands
  },
  range,
  height,
  marks = NO_MARKS,
  wrong,
  onKeyPress,
  spacePedal,
}: Pick<KeysProps, 'range' | 'height' | 'marks' | 'wrong' | 'onKeyPress' | 'spacePedal'> & {
  hands: HandsOnPiano
}) {
  const live = useLiveKeys({
    sounding: held,
    onKeyPress,
    ...(spacePedal === undefined ? {} : { spacePedal }),
  })
  return (
    <PianoHands
      {...hands}
      height={height}
      range={{ low: range.from, high: range.to }}
      marks={marks}
      wrong={wrong}
      faded={faded}
      perSecond={perSecond}
      now={now}
      playing={playing}
      held={live.down}
      onKeyPress={(key) => live.play(key)}
      onKeyRelease={live.letGo}
    />
  )
}

function ScreenPiano({
  place,
  screen = 'reading',
  keys = NO_KEYS,
  range,
  least,
  hands,
  height,
  className,
  ...piano
}: Omit<PianoProps, 'place'> & { place: 'page' | 'dock' }) {
  const { folded } = useFoldKeys(screen)
  const size = useMediaQuery(LAPTOP) ? 'laptop' : 'phone'
  const [opened] = useState(keys)
  const wanted = keyboardRange([...opened, ...keys], least?.[size] ?? MIDDLE_OCTAVES)
  const [widest, setWidest] = useState(wanted)
  if (wanted.from < widest.from || wanted.to > widest.to)
    setWidest({
      from: wanted.from < widest.from ? wanted.from : widest.from,
      to: wanted.to > widest.to ? wanted.to : widest.to,
    })
  const { selected } = piano
  const showing = selected ? keys.filter((key) => !selected.has(key)) : keys
  if (folded && place === 'page') return null
  const body = hands ? (
    <HandsKeys {...piano} hands={hands} range={range ?? widest} height={height ?? HANDS_PX[size]} />
  ) : (
    <Keys
      {...piano}
      range={range ?? widest}
      inView={rangeOf(showing) ?? rangeOf(opened)}
      spotlight
      height={height ?? KEYS_PX[size]}
    />
  )
  return place === 'dock' ? (
    <ScreenFooter bleed className="vt-keys">
      {body}
    </ScreenFooter>
  ) : (
    <div className={cn('vt-keys -mx-gutter landscape-phone:mr-beside-page-toolbar', className)}>
      {body}
    </div>
  )
}

function ExamplePiano({
  keys = NO_KEYS,
  within = keys,
  marks,
  selected,
  wrong,
  onKeyPress,
}: Omit<PianoProps, 'place'>) {
  const laptop = useMediaQuery(LAPTOP)
  const lowest = midi(within.length > 0 ? Math.min(...within) : MIDDLE_C)
  const highest = midi(Math.max(lowest, ...within))
  const low = isBlackKey(lowest) ? lowest - 1 : lowest
  const high = isBlackKey(highest) ? highest + 1 : highest
  const beside = Math.max(0, Math.ceil((EXAMPLE_SPAN.laptop - (high - low)) / 2))
  const from = midi(laptop ? low - beside : low)
  const to = midi(laptop ? high + beside : Math.max(high, low + EXAMPLE_SPAN.phone))
  const inView = within.length > 0 ? { from: midi(low), to: midi(high) } : undefined
  return (
    <div className="overflow-hidden rounded-card bg-ink elevation-menu">
      <Keys
        range={{ from, to }}
        inView={inView}
        fitInView={onKeyPress ? true : 'shown'}
        marks={marks}
        selected={selected}
        wrong={wrong}
        onKeyPress={onKeyPress}
        sound={NOTHING}
        typable={false}
        spacePedal={false}
        height={EXAMPLE_PX[laptop ? 'laptop' : 'phone']}
      />
    </div>
  )
}
