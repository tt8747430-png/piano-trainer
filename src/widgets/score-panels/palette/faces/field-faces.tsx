import type { ReactNode } from 'react'
import type { SmuflName } from '@piano/ui/smufl'
import { MusicSign } from '@piano/ui/music'
import { SERIF_SIGN, signed, type KeyFace } from './key-face'

const MORE = '…'

const typed = (sign: ReactNode): KeyFace =>
  signed(
    <>
      {sign}
      {MORE}
    </>,
    `${SERIF_SIGN} inline-flex items-center`,
  )

const typedSign = (sign: SmuflName, em: number): KeyFace =>
  typed(
    <span className="-mx-1 size-7">
      <MusicSign sign={sign} em={em} cell={28} />
    </span>,
  )

export const CLEF_FACES = { 'score/field-clef': typedSign('gClef', 16) }
export const KEY_FACES = { 'score/field-key': typed('K') }
export const TIME_FACES = { 'score/field-time': typed('4/') }
export const HOLD_FACES = { 'score/field-holds': typedSign('fermataAbove', 24) }
export const TEMPO_FACES = {
  'score/field-tempo': typed(
    <span>
      <MusicSign sign={{ note: '4' }} />=
    </span>,
  ),
}
