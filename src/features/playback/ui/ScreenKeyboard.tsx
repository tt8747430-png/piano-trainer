import type { ShownKeys } from '@piano/ui/music'
import { useState } from 'react'
import {
  keyboardRange,
  MIDDLE_OCTAVES,
  rangeOf,
  type KeyRange,
  type KeysAround,
  type Midi,
} from '@piano/music'
import { cn, LAPTOP, useMediaQuery } from '@piano/ui/lib'
import { ScreenFooter } from '@piano/ui'
import { useFoldKeys, type KeysScreen } from '../model/use-fold-keys'
import { LiveKeyboard } from './LiveKeyboard'

const PHONE_KEYS_PX = 150
const LAPTOP_KEYS_PX = 180

export function ScreenKeyboard({
  shown,
  range,
  least,
  keyPlays,
  outlined,
  selected,
  wrong,
  onKeyPress,
  spacePedal = true,
  screen = 'reading',
  place = 'dock',
  fitInView = false,
  sized,
  className,
}: {
  shown: ShownKeys
  range?: KeyRange | undefined
  least?: KeysAround | undefined
  keyPlays?: ((key: Midi) => readonly Midi[]) | undefined
  outlined?: ReadonlySet<Midi> | undefined
  selected?: ReadonlySet<Midi> | undefined
  wrong?: ReadonlySet<Midi> | undefined
  onKeyPress?: ((key: Midi) => void) | undefined
  spacePedal?: boolean
  screen?: KeysScreen
  place?: 'page' | 'dock'
  fitInView?: boolean
  sized?: number
  className?: string
}) {
  const { folded } = useFoldKeys(screen)
  const laptop = useMediaQuery(LAPTOP)
  const { keys, marks } = shown
  const [opened] = useState(keys)
  const wanted = keyboardRange(
    [...opened, ...keys],
    least ? (laptop ? least.laptop : least.phone) : MIDDLE_OCTAVES,
  )
  const [widest, setWidest] = useState(wanted)
  if (wanted.from < widest.from || wanted.to > widest.to)
    setWidest({
      from: wanted.from < widest.from ? wanted.from : widest.from,
      to: wanted.to > widest.to ? wanted.to : widest.to,
    })
  const showing = selected ? keys.filter((key) => !selected.has(key)) : keys
  if (folded && sized === undefined) return null
  const body = (
    <LiveKeyboard
      range={range ?? widest}
      inView={rangeOf(showing) ?? rangeOf(opened)}
      marks={marks}
      outlined={outlined}
      selected={selected}
      wrong={wrong}
      keyPlays={keyPlays}
      onKeyPress={onKeyPress}
      spacePedal={spacePedal}
      spotlight
      fitInView={fitInView}
      height={sized ?? (laptop ? LAPTOP_KEYS_PX : PHONE_KEYS_PX)}
    />
  )
  if (place === 'dock')
    return (
      <ScreenFooter bleed className="vt-keys">
        {body}
      </ScreenFooter>
    )
  return (
    <div className={cn('vt-keys -mx-gutter landscape-phone:mr-beside-action-bar', className)}>
      {body}
    </div>
  )
}
