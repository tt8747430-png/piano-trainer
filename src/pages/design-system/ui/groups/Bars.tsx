import { Download, History, SlidersHorizontal } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Rail, RailPanel } from '@piano/ui'
import { Live, Specimen } from '../Specimen'

const nothing = () => undefined
const PLACES = [
  { value: 'settings', icon: SlidersHorizontal },
  { value: 'notes', icon: History },
] as const
const OPEN: (typeof PLACES)[number]['value'] | null = 'settings'

export function Bars() {
  const { t } = useTranslation('design')
  return (
    <>
      <Specimen name="Rail">
        <Live start={OPEN} wide>
          {(panel, set) => (
            <div className="flex h-96 border border-border">
              <Rail
                id="example-rail"
                label={t('words.practice')}
                places={PLACES.map(({ value, icon }) => ({
                  value,
                  icon,
                  label: t(`words.${value}`),
                }))}
                value={panel}
                onValue={set}
                search={{
                  actions: [
                    { id: 'download', label: t('words.download'), icon: Download, run: nothing },
                  ],
                  slash: false,
                  onShortcuts: nothing,
                }}
                panel={
                  panel ? (
                    <RailPanel title={t(`words.${panel}`)} onFold={() => set(null)}>
                      <p>{t('words.titleNote')}</p>
                    </RailPanel>
                  ) : null
                }
              />
            </div>
          )}
        </Live>
      </Specimen>
    </>
  )
}
