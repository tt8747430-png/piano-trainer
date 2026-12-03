import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { SettingsGroup } from '@/shared/ui'
import { isMidiConnected, useMidiConnection } from '../use-midi-connection'
import { useMidiSummary } from '../use-midi-summary'

/**
 * The MIDI keyboard popover's rows (the boards' MIDI keyboard, Flat's MIDI settings in its band): the
 * Keyboard in use, and with none, how to connect one; `children` after them (the Chord player's Follow).
 * One implementation for the Player, the editor and the Chord player.
 */
export function MidiKeyboardRows({ children }: { children?: ReactNode }) {
  const { t } = useTranslation('common')
  const midi = useMidiSummary()
  const { connection } = useMidiConnection()
  return (
    <SettingsGroup flush>
      <div className="flex min-h-12 items-center gap-3 py-1.5 pr-3 pl-4">
        <span className="flex-1 text-base">{t('keyboard')}</span>
        <span className="truncate text-base text-muted-foreground tabular-nums" aria-live="polite">
          {midi}
        </span>
      </div>
      {isMidiConnected(connection) ? null : (
        <p className="mt-0.5 mb-2.5 px-4 text-base/[1.4] text-pretty text-muted-foreground lg:text-[0.9375rem]/[1.4]">
          {t('midi.connectHow')}
        </p>
      )}
      {children}
    </SettingsGroup>
  )
}
