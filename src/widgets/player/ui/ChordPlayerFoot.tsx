import { useMemo, useState, type ReactNode } from 'react'
import { cn, LANDSCAPE_PHONE, LAPTOP, useMediaQuery, useRootSize } from '@piano/ui/lib'
import type { Chord } from '@piano/music'
import { Piano } from '@/features/playback'
import type { ArrangerAt } from '../model/arranger-at'
import { KEYS_PX } from '../model/keys-px'
import {
  CHORD_PLAYER_KEYS,
  CHORD_PLAYER_LAPTOP_KEYS,
  litKeys,
  WIDER_THAN_PHONE,
} from '../model/lit-keys'

const FOOT = { block: '--screen-footer' }
const OVER = { block: '--over-screen-footer' }

export function ChordPlayerFoot({
  arrangerAt,
  arranger,
  covered,
  narrow,
  keys,
}: {
  arrangerAt: ArrangerAt | null
  arranger: ReactNode
  covered: boolean
  narrow: boolean
  keys: ReactNode
}) {
  const [foot, setFoot] = useState<HTMLDivElement | null>(null)
  useRootSize(foot, FOOT)
  const [over, setOver] = useState<HTMLDivElement | null>(null)
  useRootSize(over, OVER)
  return (
    <div ref={setFoot} className="shrink-0">
      {arrangerAt === 'dock' ? (
        <div className="flex shrink-0 justify-center px-4 pb-3">
          <div className="w-full max-w-140">{arranger}</div>
        </div>
      ) : arrangerAt === 'float' && !covered ? (
        <div className="relative z-bar h-0 shrink-0">
          <div ref={setOver} className="absolute inset-x-4 bottom-2">
            {arranger}
          </div>
        </div>
      ) : arrangerAt === 'phone' ? (
        <div
          className={cn('mx-4 my-2 shrink-0 sm:mx-auto sm:w-full sm:max-w-140', narrow && 'flex')}
        >
          {arranger}
        </div>
      ) : null}
      {keys}
    </div>
  )
}

export function ChordKeys({
  chord,
  sounds,
  lifted,
}: {
  chord: Chord | undefined
  sounds: boolean
  lifted: boolean
}) {
  const laptop = useMediaQuery(LAPTOP)
  const side = useMediaQuery(LANDSCAPE_PHONE)
  const widerThanPhone = useMediaQuery(WIDER_THAN_PHONE)
  const { keys, marks } = litKeys(chord)
  const sounding = useMemo(() => new Set(sounds ? keys : []), [sounds, keys])
  return (
    <div className={cn('shrink-0 overflow-hidden line-t', lifted && 'relative z-over-layer')}>
      <Piano
        place="panel"
        range={widerThanPhone ? CHORD_PLAYER_LAPTOP_KEYS : CHORD_PLAYER_KEYS}
        marks={marks}
        keys={keys}
        sounding={sounding}
        height={KEYS_PX[laptop ? 'laptop' : side ? 'side' : 'phone']}
        typing="keys"
      />
    </div>
  )
}
