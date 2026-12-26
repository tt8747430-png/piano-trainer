import { Mic, MicVocal, Play } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { selectSound, useSettings } from '@/entities/settings'
import type { TrackId } from '@/features/playback'
import { cn } from '@/shared/lib'
import type { NoteHand } from '@/shared/lib/arrangement'
import { midi } from '@/shared/lib/music'
import { isSingleStaff, staffPlace, type StaffId } from '@/shared/lib/notation'
import type { NoteSound } from '@/shared/lib/schedule'
import { useServices } from '@/shared/lib/services'
import { KeysIcon } from '@/shared/ui'

export function PartGlyph({ id }: { id: TrackId }) {
  const Glyph = id === 'recording' ? MicVocal : isSingleStaff(id) ? Mic : KeysIcon
  return (
    <Glyph aria-hidden className="me-2 size-5 shrink-0 text-muted-foreground large-text:hidden" />
  )
}

export function PartToggle({
  label,
  on,
  onPress,
  children,
}: {
  label: string
  on: boolean | 'mixed'
  onPress: () => void
  children: ReactNode
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={on}
      onClick={onPress}
      className={cn(
        'grid size-11 shrink-0 cursor-pointer place-items-center rounded-pill',
        on === 'mixed'
          ? 'bg-chosen text-foreground'
          : on
            ? 'bg-foreground text-background'
            : 'text-foreground hover:bg-muted',
      )}
    >
      {children}
    </button>
  )
}

const TEST_NOTES = [0, 4, 7, 12]
const TEST_STEP = 0.18
const TEST_LENGTH = 0.6
const TEST_VELOCITY = 0.7
const TREBLE_C = 60
const BASS_C = 48
const PERCENT = 100

function testSounds(id: StaffId): NoteSound[] {
  const hand: NoteHand = id === 'treble' ? 'rh' : id === 'bass' ? 'lh' : 'staff'
  const from = id === 'bass' ? BASS_C : TREBLE_C
  const staff = isSingleStaff(id) ? staffPlace(id) : undefined
  return TEST_NOTES.map((above, i) => ({
    kind: 'note',
    midi: midi(from + above),
    at: i * TEST_STEP,
    duration: TEST_LENGTH,
    velocity: TEST_VELOCITY,
    part: hand,
    ...(staff === undefined ? {} : { staff }),
  }))
}

export function PartTest({ id, part }: { id: StaffId; part: string }) {
  const { t } = useTranslation('player')
  const { audio } = useServices()
  const sound = useSettings(selectSound)
  const test = () => {
    void audio.unlock()
    const gain = (sound.master / PERCENT) * ((sound.staves[id] ?? PERCENT) / PERCENT)
    const pan = (sound.pans[id] ?? 0) / PERCENT
    audio.play(
      testSounds(id),
      undefined,
      () => gain,
      () => pan,
    )
  }
  const label = t('audio.test', { part })
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={test}
      className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-pill text-foreground hover:bg-muted"
    >
      <Play aria-hidden className="size-[1.125rem]" strokeWidth={1.8} />
    </button>
  )
}
