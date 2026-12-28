import { Download, FolderPlus, History, Play, Plus, SlidersHorizontal, Trash2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import {
  Fab,
  FabLink,
  FloatingBar,
  Rail,
  RailButton,
  RailPanel,
  RoundButton,
  SelectAct,
  SelectDock,
  RailActions,
} from '@piano/ui'
import { Live, Show, Specimen } from '../Specimen'

const nothing = () => undefined
const OPEN: string | null = 'settings'

export function Bars() {
  const { t } = useTranslation('design')
  return (
    <>
      <Specimen name="Rail">
        <Live start={OPEN} wide>
          {(panel, set) => (
            <div className="flex h-72 border border-hairline">
              <Rail
                label={t('words.practice')}
                value={panel}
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
      <Specimen name="RailActions">
        <Show>
          <RailActions
            actions={[{ id: 'download', label: t('words.download'), icon: Download, run: nothing }]}
            slash={false}
            onShortcuts={nothing}
          />
        </Show>
      </Specimen>
      <Specimen name="SelectDock">
        <Show wide>
          <SelectDock inSheet label={t('words.actions')}>
            <SelectAct label={t('words.add')} icon={FolderPlus} />
            <SelectAct label={t('words.download')} icon={Download} />
            <SelectAct label={t('words.delete')} icon={Trash2} destructive />
          </SelectDock>
        </Show>
      </Specimen>
      <Specimen name="FloatingBar">
        <Show wide>
          <FloatingBar label={t('words.practice')}>
            <RoundButton label={t('words.listen')} icon={Play} variant="ghost" />
            <RoundButton label={t('words.settings')} icon={SlidersHorizontal} variant="ghost" />
          </FloatingBar>
        </Show>
      </Specimen>
      <Specimen name="Fab">
        <Show>
          <Fab label={t('words.add')} icon={Plus} />
          <Fab label={t('words.practise')} icon={Play} extended />
        </Show>
      </Specimen>
      <Specimen name="FabLink">
        <Show>
          <FabLink label={t('words.practise')} icon={Play} extended href="#FabLink" />
        </Show>
      </Specimen>
    </>
  )
}
