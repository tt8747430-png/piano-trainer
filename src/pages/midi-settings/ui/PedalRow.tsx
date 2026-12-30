import { X } from 'lucide-react'
import { useRef } from 'react'
import { useTranslation } from 'react-i18next'
import type { MidiCommand } from '@/entities/settings'
import { Button, Row } from '@piano/ui'

const PEDALS = { 64: '64', 66: '66', 67: '67' } as const

const isPedal = (controller: number): controller is keyof typeof PEDALS => controller in PEDALS

export function PedalRow({
  command,
  controller,
  listening,
  whyOff,
  onListen,
  onCancel,
  onClear,
}: {
  command: MidiCommand
  controller: number | null
  listening: boolean
  whyOff: string | undefined
  onListen: () => void
  onCancel: () => void
  onClear: () => void
}) {
  const { t } = useTranslation('common')
  const button = useRef<HTMLButtonElement>(null)
  const action = t(`midiSettings.commands.${command}`)
  const asked = t('midiSettings.commands.listening')
  const named =
    controller === null
      ? null
      : isPedal(controller)
        ? t(`midiSettings.commands.controllers.${PEDALS[controller]}`)
        : t('midiSettings.commands.controllers.other', { number: controller })
  const face = listening
    ? { label: t('midiSettings.commands.cancelFor', { action }), words: t('confirm.cancel') }
    : named === null
      ? {
          label: t('midiSettings.commands.setFor', { action }),
          words: t('midiSettings.commands.set'),
        }
      : { label: t('midiSettings.commands.change', { action, controller: named }), words: named }
  return (
    <Row
      as="static"
      title={action}
      note={listening ? asked : undefined}
      control={
        <div className="flex items-center justify-end gap-2">
          <span role="status" className="sr-only">
            {listening ? asked : null}
          </span>
          <Button
            ref={button}
            tone="outline"
            label={face.label}
            reason={whyOff}
            onClick={listening ? onCancel : onListen}
            onKeyDown={(event) => {
              if (!listening || event.key !== 'Escape') return
              event.preventDefault()
              event.stopPropagation()
              onCancel()
            }}
          >
            {face.words}
          </Button>
          {named === null || listening ? null : (
            <Button
              icon={X}
              label={t('midiSettings.commands.clear', { action, controller: named })}
              onClick={() => {
                onClear()
                button.current?.focus()
              }}
            />
          )}
        </div>
      }
    />
  )
}
