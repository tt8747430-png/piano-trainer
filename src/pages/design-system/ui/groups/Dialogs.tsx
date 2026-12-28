import { written } from '../../model/code-of'
import { useTranslation } from 'react-i18next'
import {
  ConfirmDialog,
  DialogField,
  FormDialog,
  MakeSheet,
  NewSheet,
  Sheet,
  SheetContent,
  SheetPart,
  VersionsDialog,
  type VersionsFound,
} from '@piano/ui'
import { Button } from '@piano/ui/primitives/button'
import { Live, Specimen } from '../Specimen'

const KEPT: VersionsFound = {
  ok: true,
  value: [
    { version: '3', publishedAt: '12.12.2026' },
    { version: '2', publishedAt: '04.11.2026' },
  ],
}
const keptVersions = written(() => Promise.resolve(KEPT), '() => Promise.resolve(kept)')

export function Dialogs() {
  const { t } = useTranslation('design')
  const opener = (set: (open: boolean) => void) => (
    <Button variant="outline" onClick={() => set(true)}>
      {t('words.open')}
    </Button>
  )
  return (
    <>
      <Specimen name="Sheet">
        <Live start={false}>
          {(open, set) => (
            <>
              {opener(set)}
              <Sheet open={open} onOpenChange={set}>
                <SheetContent title={t('words.settings')}>
                  <p className="p-4">{t('words.titleNote')}</p>
                </SheetContent>
              </Sheet>
            </>
          )}
        </Live>
      </Specimen>
      <Specimen name="MakeSheet">
        <Live start={false}>
          {(open, set) => (
            <>
              {opener(set)}
              <MakeSheet open={open} onOpenChange={set} title={t('words.song')}>
                <SheetPart title={t('words.notes')} detail={t('words.titleNote')}>
                  <p>{t('words.countInHelp')}</p>
                </SheetPart>
              </MakeSheet>
            </>
          )}
        </Live>
      </Specimen>
      <Specimen name="NewSheet">
        <Live start={{ open: false, name: '' }}>
          {(now, set) => (
            <>
              {opener((open) => set({ ...now, open }))}
              <NewSheet
                open={now.open}
                onOpenChange={(open) => set({ ...now, open })}
                title={t('words.newPlaylist')}
                nameLabel={t('words.title')}
                name={now.name}
                onName={(name) => set({ ...now, name })}
                createLabel={t('words.create')}
                onCreate={() => set({ open: false, name: '' })}
              />
            </>
          )}
        </Live>
      </Specimen>
      <Specimen name="FormDialog">
        <Live start={{ open: false, name: t('words.playlist') }}>
          {(now, set) => (
            <>
              {opener((open) => set({ ...now, open }))}
              <FormDialog
                open={now.open}
                onOpenChange={(open) => set({ ...now, open })}
                title={t('words.edit')}
                width={420}
                saveLabel={t('words.save')}
                onSave={() => set({ ...now, open: false })}
              >
                <DialogField
                  label={t('words.title')}
                  value={now.name}
                  onValue={(name) => set({ ...now, name })}
                />
              </FormDialog>
            </>
          )}
        </Live>
      </Specimen>
      <Specimen name="ConfirmDialog">
        <Live start={false}>
          {(open, set) => (
            <>
              {opener(set)}
              <ConfirmDialog
                open={open}
                onOpenChange={set}
                title={t('words.deleteTitle')}
                body={t('words.deleteBody')}
                action={t('words.delete')}
                onConfirm={() => set(false)}
              />
            </>
          )}
        </Live>
      </Specimen>
      <Specimen name="VersionsDialog">
        <Live start={false}>
          {(open, set) => (
            <>
              {opener(set)}
              <VersionsDialog
                open={open}
                onOpenChange={set}
                title={t('words.song')}
                busy={false}
                versions={keptVersions}
                dateSaid={(at) => at}
                onRestore={() => set(false)}
              />
            </>
          )}
        </Live>
      </Specimen>
    </>
  )
}
