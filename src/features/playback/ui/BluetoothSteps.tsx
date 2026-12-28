import { ItemPicture } from '@piano/ui/music'
import { useTranslation } from 'react-i18next'

const STEPS = ['power', 'pair', 'back'] as const

const SYSTEMS = ['mac', 'windows', 'android', 'ios'] as const

export function BluetoothSteps() {
  const { t } = useTranslation('common')
  return (
    <ol className="flex flex-col gap-6 p-4">
      {STEPS.map((step, index) => (
        <li key={step} className="flex items-start gap-3">
          <ItemPicture
            picture={{ kind: 'word', text: String(index + 1), paint: 'sky' }}
            size="small"
          />
          <div className="flex min-w-0 flex-1 flex-col gap-1 pt-0.75">
            <span className="text-base leading-snug font-semibold text-pretty">
              {t(`midiSettings.bluetooth.steps.${step}.head`)}
            </span>
            {step === 'pair' ? (
              <dl className="mt-2 grid gap-x-4 gap-y-3 text-sm sm:grid-cols-[max-content_1fr]">
                {SYSTEMS.map((system) => (
                  <div
                    key={system}
                    className="grid gap-1 sm:col-span-2 sm:grid-cols-subgrid sm:gap-x-4"
                  >
                    <dt className="font-medium">
                      {t(`midiSettings.bluetooth.systems.${system}.name`)}
                    </dt>
                    <dd className="text-pretty text-muted-foreground">
                      {t(`midiSettings.bluetooth.systems.${system}.text`)}
                    </dd>
                  </div>
                ))}
              </dl>
            ) : (
              <span className="text-sm text-pretty text-muted-foreground">
                {t(`midiSettings.bluetooth.steps.${step}.text`)}
              </span>
            )}
          </div>
        </li>
      ))}
    </ol>
  )
}
