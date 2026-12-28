import { letterIndex, type Hands, type PlacedChord, type PlacedTone } from '@piano/music'
import { HandsPicture } from './HandsPicture'
import { PianoPicture } from './PianoPicture'

const HEAD = { rx: 3.5, ry: 2.5 }
const BOX = { width: 16, height: 26 }
const STEP = HEAD.ry
const SECOND_SHIFT = HEAD.rx * 1.7

function InversionPicture({ notes, inversion }: { notes: number; inversion: number }) {
  const size = Math.min(Math.max(notes, 3), 4)
  const stack = Array.from({ length: size }, (_, tone) => ({
    root: tone === 0,
    step: tone * 2 + (tone < inversion ? 7 : 0),
  })).sort((a, b) => a.step - b.step)
  const lowest = stack[0]?.step ?? 0
  const span = ((stack.at(-1)?.step ?? 0) - lowest) * STEP
  const foot = (BOX.height + span) / 2
  const left = (BOX.width - SECOND_SHIFT) / 2
  return (
    <svg viewBox={`0 0 ${BOX.width} ${BOX.height}`} aria-hidden className="h-8 w-5 shrink-0">
      {stack.map(({ root, step }, i) => {
        const beside = i > 0 && step - (stack[i - 1]?.step ?? step) === 1
        const cx = left + (beside ? SECOND_SHIFT : 0)
        const cy = foot - (step - lowest) * STEP
        return (
          <ellipse
            key={step}
            cx={cx}
            cy={cy}
            rx={HEAD.rx}
            ry={HEAD.ry}
            transform={`rotate(-20 ${cx} ${cy})`}
            className={root ? 'fill-role-root' : 'fill-current'}
          />
        )
      })}
    </svg>
  )
}

const staffStep = ({ midi, tone }: PlacedTone) =>
  (Math.floor((midi - tone.note.accidental) / 12) - 1) * 7 + letterIndex(tone.note.letter)

function headsOf(notes: readonly number[]): { at: number; aside: boolean }[] {
  const heads: { at: number; aside: boolean }[] = []
  for (const at of notes) {
    const below = heads.at(-1)
    heads.push({ at, aside: below !== undefined && at - below.at === 1 && !below.aside })
  }
  return heads
}

function VoicingPicture({ placed }: { placed: PlacedChord }) {
  const notes = [...placed.lh, ...placed.rh].toSorted((a, b) => a.midi - b.midi).map(staffStep)
  const low = notes[0] ?? 0
  const high = notes.at(-1) ?? 0
  const scale = Math.min(2, 16 / Math.max(1, high - low))
  const heads = headsOf(notes).map(({ at, aside }) => ({
    cx: aside ? 15 : 10,
    cy: 19.5 - (at - low) * scale,
  }))
  return (
    <svg viewBox="0 0 24 22" aria-hidden className="h-5.5 w-6 shrink-0">
      <path
        d="M2 3.5H22M2 7.5H22M2 11.5H22M2 15.5H22M2 19.5H22"
        stroke="currentColor"
        strokeOpacity=".28"
        strokeWidth="1"
      />
      {heads.map(({ cx, cy }, index) => (
        <ellipse
          key={index}
          cx={cx}
          cy={cy}
          rx="2.9"
          ry="2.05"
          transform={`rotate(-18 ${cx} ${cy})`}
          fill="currentColor"
        />
      ))}
    </svg>
  )
}

export type OptionPictureOf =
  | Hands
  | 'keys'
  | 'hands'
  | { readonly inversion: number; readonly notes: number }
  | { readonly voicing: PlacedChord }

export function OptionPicture({ of }: { of: OptionPictureOf }) {
  if (of === 'keys' || of === 'hands') return <PianoPicture view={of} />
  if (typeof of === 'string') return <HandsPicture hands={of} />
  if ('inversion' in of) return <InversionPicture notes={of.notes} inversion={of.inversion} />
  return <VoicingPicture placed={of.voicing} />
}
