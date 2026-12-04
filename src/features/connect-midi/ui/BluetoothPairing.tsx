import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { GroupLink, Sheet, SheetContent } from '@/shared/ui'

const STEPS = ['power', 'mac', 'windows', 'android', 'ios', 'back'] as const

export function BluetoothPairing() {
  const { t } = useTranslation('common')
  const [open, setOpen] = useState(false)
  return (
    <>
      <GroupLink label={t('midiSettings.bluetooth.connect')} onClick={() => setOpen(true)} />
      <Sheet at={{ width: 'w-115' }} open={open} onOpenChange={setOpen}>
        <SheetContent title={t('midiSettings.bluetooth.connect')}>
          <ol className="flex flex-col gap-4">
            {STEPS.map((step, index) => (
              <li key={step} className="flex items-start gap-3">
                <span
                  aria-hidden
                  className="grid size-7 shrink-0 place-items-center rounded-pill bg-muted text-sm font-bold tabular-nums"
                >
                  {index + 1}
                </span>
                <span className="min-w-0 flex-1 pt-0.75 text-[0.9375rem]/[1.45] text-pretty">
                  <b>{t(`midiSettings.bluetooth.${step}.head`)}</b>{' '}
                  {t(`midiSettings.bluetooth.${step}.text`)}
                </span>
              </li>
            ))}
          </ol>
        </SheetContent>
      </Sheet>
    </>
  )
}
