import {
  CardList,
  DeleteGroup,
  GearButton,
  Group,
  ItemRows,
  PanelGroup,
  Properties,
  PropertyPicker,
  PropertyPickerRow,
  PropertyRow,
  Row,
  SettingsGear,
  SettingsWindow,
  SheetAct,
  SheetCard,
  SheetRow,
  SheetSection,
  StatTile,
  SwitchRow,
  WindowHeader,
} from '@piano/ui'
import { Button } from '@piano/ui/primitives/button'
import { Dialog, DialogContent } from '@piano/ui/primitives/dialog'
import { FolderPlus } from 'lucide-react'
import type { ComponentProps } from 'react'
import { useTranslation } from 'react-i18next'
import { written } from '../../model/code-of'
import { Live, Show, Specimen } from '../Specimen'

const nothing = () => undefined
const TEMPO = '96'
const ON: boolean = true

const PANEL = { countIn: true, loop: false }

export function Settings() {
  const { t } = useTranslation('design')
  const levels = written(
    ({ close }: { close: () => void }) => (
      <div className="p-4">
        <Button onClick={close}>{t('words.easy')}</Button>
      </div>
    ),
    `({ close }) => (\n  <div className="p-4">\n    <Button onClick={close}>${t('words.easy')}</Button>\n  </div>\n)`,
    Button,
  )
  return (
    <>
      <Specimen name="SwitchRow">
        <Live start={ON} wide>
          {(on, set) => <SwitchRow label={t('words.countIn')} on={on} onChange={set} />}
        </Live>
      </Specimen>
      <Specimen name="PanelGroup">
        <Live start={PANEL} wide>
          {(now, set) => (
            <PanelGroup label={t('words.practice')}>
              <SwitchRow
                label={t('words.countIn')}
                on={now.countIn}
                onChange={(countIn) => set({ ...now, countIn })}
              />
              <SwitchRow
                label={t('words.loop')}
                on={now.loop}
                onChange={(loop) => set({ ...now, loop })}
              />
            </PanelGroup>
          )}
        </Live>
      </Specimen>
      <Specimen name="PropertyPickerRow">
        <Show wide>
          <PropertyPickerRow
            title={t('words.level')}
            value={t('words.easy')}
            empty={t('words.add')}
          >
            {levels}
          </PropertyPickerRow>
        </Show>
      </Specimen>
      <Specimen name="PropertyPicker">
        <Show>
          <PropertyPicker
            title={t('words.level')}
            trigger={written(
              (props: ComponentProps<'button'>) => (
                <Button variant="outline" {...props}>
                  {t('words.level')}
                </Button>
              ),
              `(props) => (\n  <Button variant="outline" {...props}>\n    ${t('words.level')}\n  </Button>\n)`,
              Button,
            )}
          >
            {levels}
          </PropertyPicker>
        </Show>
      </Specimen>
      <Specimen name="ItemRows">
        <Live start={t('words.playlist')} wide>
          {(title, set) => (
            <ItemRows
              title={title}
              group={t('words.about')}
              rename={t('words.rename')}
              maxLength={80}
              onRename={written((name: string) => {
                set(name)
                return true
              }, "(name) => name !== ''")}
              onDuplicate={nothing}
            />
          )}
        </Live>
      </Specimen>
      <Specimen name="DeleteGroup">
        <Show wide>
          <DeleteGroup
            label={t('words.delete')}
            confirm={{ title: t('words.deleteTitle'), body: t('words.deleteBody') }}
            onDelete={nothing}
          />
        </Show>
      </Specimen>
      <Specimen name="SettingsWindow">
        <Live start={false}>
          {(open, set) => (
            <>
              <Button variant="outline" onClick={() => set(true)}>
                {t('words.open')}
              </Button>
              <SettingsWindow open={open} onOpenChange={set} title={t('words.settings')}>
                <Group title={t('words.practice')}>
                  <Row title={t('words.tempo')} value="96" />
                </Group>
              </SettingsWindow>
            </>
          )}
        </Live>
      </Specimen>
      <Specimen name="WindowHeader">
        <Live start={false}>
          {(open, set) => (
            <>
              <Button variant="outline" onClick={() => set(true)}>
                {t('words.open')}
              </Button>
              <Dialog open={open} onOpenChange={set}>
                <DialogContent showCloseButton={false} className="gap-0 p-0">
                  <WindowHeader title={t('words.settings')} closeLabel={t('words.close')} />
                  <p className="p-8">{t('words.titleNote')}</p>
                </DialogContent>
              </Dialog>
            </>
          )}
        </Live>
      </Specimen>
      <Specimen name="GearButton">
        <Live start={false}>
          {(open, set) => (
            <GearButton title={t('words.settings')} open={open} onToggle={() => set(!open)} />
          )}
        </Live>
      </Specimen>
      <Specimen name="SettingsGear">
        <Live start={ON}>
          {(on, set) => (
            <SettingsGear title={t('words.settings')}>
              <SwitchRow label={t('words.countIn')} on={on} onChange={set} />
            </SettingsGear>
          )}
        </Live>
      </Specimen>
      <Specimen name="Properties">
        <Show wide>
          <Properties label={t('words.about')}>
            <PropertyRow name={t('words.level')}>{t('words.easy')}</PropertyRow>
            <PropertyRow name={t('words.tempo')}>{TEMPO}</PropertyRow>
          </Properties>
        </Show>
      </Specimen>
      <Specimen name="SheetCard">
        <Show wide>
          <SheetSection title={t('words.practice')}>
            <SheetCard>
              <SheetRow label={t('words.tempo')}>{TEMPO}</SheetRow>
              <SheetAct icon={<FolderPlus aria-hidden />} onClick={nothing}>
                {t('words.newPlaylist')}
              </SheetAct>
            </SheetCard>
          </SheetSection>
        </Show>
      </Specimen>
      <Specimen name="StatTile">
        <Show>
          <dl>
            <StatTile figure="42" unit={t('words.minutes')} label={t('words.practice')} />
          </dl>
        </Show>
      </Specimen>
      <Specimen name="CardList">
        <Show wide>
          <CardList>
            <Row title={t('words.playlist')} value={t('words.count')} opens onClick={nothing} />
            <Row title={t('words.song')} opens onClick={nothing} />
          </CardList>
        </Show>
      </Specimen>
    </>
  )
}
