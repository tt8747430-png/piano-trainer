import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { GroupLink, Sheet, SheetContent } from '@/shared/ui'

const SYSTEMS = ['mac', 'windows', 'android', 'ios'] as const

function Step({ number, children }: { number: number; children: ReactNode }) {
  return (
    <li className="flex items-start gap-3 py-3">
      <span
        aria-hidden
        className="grid size-8 shrink-0 place-items-center rounded-pill bg-muted font-semibold tabular-nums"
      >
        {number}
      </span>
      <div className="min-w-0 flex-1 pt-1 text-pretty">{children}</div>
    </li>
  )
}

export function BluetoothPairing() {
  const { t } = useTranslation('common')
  const [open, setOpen] = useState(false)
  return (
    <>
      <GroupLink label={t('midiSettings.bluetooth.connect')} onClick={() => setOpen(true)} />
      <Sheet at={{ width: 'w-105' }} open={open} onOpenChange={setOpen}>
        <SheetContent
          title={t('midiSettings.bluetooth.connect')}
          description={t('midiSettings.bluetooth.steps')}
        >
          <ol className="flex flex-col rows-hairline">
            <Step number={1}>{t('midiSettings.bluetooth.power')}</Step>
            <Step number={2}>
              {t('midiSettings.bluetooth.pair')}
              <ul className="mt-2 flex list-disc flex-col gap-1.5 ps-5 marker:text-muted-foreground">
                {SYSTEMS.map((system) => (
                  <li key={system}>{t(`midiSettings.bluetooth.${system}`)}</li>
                ))}
              </ul>
            </Step>
            <Step number={3}>{t('midiSettings.bluetooth.back')}</Step>
          </ol>
        </SheetContent>
      </Sheet>
    </>
  )
}
