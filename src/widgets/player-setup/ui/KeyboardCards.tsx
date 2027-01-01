import { useEffect, useRef, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { selectSound, useSettings, useSettingsStoreApi } from '@/entities/settings'
import { setSound } from '@/features/preferences'
import { Choice } from '@piano/ui'
import { KEYBOARD_SOUNDS, midi, type KeyboardSound } from '@piano/music'
import type { NoteSound } from '@/shared/lib/schedule'
import { useServices } from '@/shared/lib/services'

const PICTURES: Record<KeyboardSound, ReactNode> = {
  piano: (
    <path d="M4 20V9a5 5 0 0 1 5-5c4 0 4.500 5 8 6.500 3 1.200 7 1.500 7 5.500v4zM4 20v4h20v-4M8 20v4M12 20v4M16 20v4M20 20v4" />
  ),
  electricPiano: (
    <path d="M3 9h22v7H3zM3 12.500h22M7 12.500V16M11 12.500V16M15 12.500V16M19 12.500V16M6 16l-2 9M22 16l2 9" />
  ),
  organ: (
    <path d="M5 4h18v21H5zM3 11h22M3 17h22M9 11v3M14 11v3M19 11v3M9 17v3M14 17v3M19 17v3M9 7.500h.01M14 7.500h.01M19 7.500h.01" />
  ),
  churchOrgan: (
    <path d="M4 10h3v11H4zM9 6.500h3V21H9zM16 6.500h3V21h-3zM21 10h3v11h-3zM12 3h4v18h-4M3 25h22" />
  ),
}

const CHORD = [48, 60, 64, 67, 72]
const STEP = 0.07
const LENGTH = 1.2
const VELOCITY = 0.65

const SAMPLE: readonly NoteSound[] = CHORD.map((key, at) => ({
  kind: 'note',
  midi: midi(key),
  at: at * STEP,
  duration: LENGTH,
  velocity: VELOCITY,
  part: 'rh',
}))

export function KeyboardCards() {
  const { t } = useTranslation('player')
  const { audio } = useServices()
  const settings = useSettingsStoreApi()
  const value = useSettings((state) => selectSound(state).keyboard)
  const asked = useRef(0)
  useEffect(
    () => () => {
      asked.current++
    },
    [],
  )
  const pick = async (keyboard: KeyboardSound) => {
    const ask = ++asked.current
    setSound(settings, { keyboard })
    audio.keyboard(keyboard)
    if (audio.sounding().size > 0) return
    await audio.unlock()
    await audio.need(SAMPLE)
    if (asked.current === ask && audio.sounding().size === 0) audio.play(SAMPLE)
  }
  return (
    <Choice
      look="tiles"
      columns={2}
      label={t('audio.keyboard')}
      value={value}
      options={KEYBOARD_SOUNDS.map((each) => ({
        value: each,
        label: t(`audio.keyboards.${each}`),
      }))}
      onChange={(keyboard) => void pick(keyboard)}
      tile={({ value: each, label }) => (
        <span className="flex min-h-14 flex-col items-start gap-1 p-3 text-start text-sm/tight font-medium">
          <svg
            viewBox="0 0 28 28"
            aria-hidden
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="round"
            strokeLinecap="round"
            className="size-7 shrink-0"
          >
            {PICTURES[each]}
          </svg>
          {label}
        </span>
      )}
    />
  )
}
