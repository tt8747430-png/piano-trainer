import { Download, History, SlidersHorizontal } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Rail, RailButton, RailPanel } from '@piano/ui'
import { Live, Specimen } from '../Specimen'

const nothing = () => undefined
const OPEN: string | null = 'settings'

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
                value={panel}
                search={{
                  actions: [
                    { id: 'download', label: t('words.download'), icon: Download, run: nothing },
                  ],
                  slash: false,
                  onShortcuts: nothing,
                }}
                panel={
                  panel ? (
                    <RailPanel title={t('words.settings')} onFold={() => set(null)}>
                      <p>{t('words.titleNote')}</p>
                    </RailPanel>
                  ) : null
                }
              >
                <RailButton
                  value="settings"
                  label={t('words.settings')}
                  icon={SlidersHorizontal}
                  onClick={() => set(panel === 'settings' ? null : 'settings')}
                />
                <RailButton
                  value="history"
                  label={t('words.notes')}
                  icon={History}
                  onClick={() => set(panel === 'history' ? null : 'history')}
                />
              </Rail>
            </div>
          )}
        </Live>
      </Specimen>
    </>
  )
}
