import { written } from '../../model/code-of'
import { useTranslation } from 'react-i18next'
import {
  ConfirmDialog,
  AdaptiveDialog,
  Row,
  SearchField,
  Sheet,
  SheetContent,
  SheetTrigger,
  VersionsWindow,
  type VersionsFound,
  NameDialog,
  TextField,
  Group,
} from '@piano/ui'
import { Button } from '@piano/ui/primitives/button'
import { Live, Show, Specimen } from '../Specimen'

const KEPT: VersionsFound = {
  ok: true,
  value: [
    { version: '3', publishedAt: '12.12.2026' },
    { version: '2', publishedAt: '04.11.2026' },
  ],
}
const keptVersions = written(() => Promise.resolve(KEPT), '() => Promise.resolve(kept)')

const nothing = () => undefined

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
                  <p>{t('words.titleNote')}</p>
                </SheetContent>
              </Sheet>
            </>
          )}
        </Live>
        <Show>
          <Sheet laptop="popover" width="w-72">
            <SheetTrigger render={<Button variant="outline">{t('words.level')}</Button>} />
            <SheetContent title={t('words.level')}>
              <p>{t('words.titleNote')}</p>
            </SheetContent>
          </Sheet>
        </Show>
        <Live start={false}>
          {(open, set) => (
            <>
              {opener(set)}
              <Sheet laptop="side" open={open} onOpenChange={set}>
                <SheetContent title={t('words.settings')}>
                  <p>{t('words.titleNote')}</p>
                </SheetContent>
              </Sheet>
            </>
          )}
        </Live>
      </Specimen>
      <Specimen name="AdaptiveDialog">
        <Live start={{ open: false, name: t('words.playlist') }}>
          {(now, set) => (
            <>
              {opener((open) => set({ ...now, open }))}
              <AdaptiveDialog
                open={now.open}
                onOpenChange={(open) => set({ ...now, open })}
                title={t('words.rename')}
                submit={{ label: t('words.save'), onSubmit: () => set({ ...now, open: false }) }}
              >
                <TextField
                  label={t('words.title')}
                  value={now.name}
                  onChange={(name) => set({ ...now, name })}
                />
              </AdaptiveDialog>
            </>
          )}
        </Live>
        <Live start={false}>
          {(open, set) => (
            <>
              {opener(set)}
              <AdaptiveDialog
                size="tall"
                phone="page"
                dismiss="close"
                open={open}
                onOpenChange={set}
                title={t('words.settings')}
              >
                <Group title={t('words.practice')}>
                  <Row title={t('words.tempo')} value="96" />
                </Group>
              </AdaptiveDialog>
            </>
          )}
        </Live>
        <Live start={false}>
          {(open, set) => (
            <>
              {opener(set)}
              <AdaptiveDialog
                size="large"
                dismiss="done"
                open={open}
                onOpenChange={set}
                title={t('words.settings')}
                nav={{
                  label: t('words.settings'),
                  content: <SearchField label={t('words.search')} value="" onChange={nothing} />,
                }}
              >
                <p>{t('words.countInHelp')}</p>
              </AdaptiveDialog>
            </>
          )}
        </Live>
        <Live start={false}>
          {(open, set) => (
            <>
              {opener(set)}
              <AdaptiveDialog
                size="medium"
                open={open}
                onOpenChange={set}
                title={t('words.settings')}
                back={{ label: t('words.practice'), onClick: () => set(false) }}
                submit={{
                  label: t('words.save'),
                  onSubmit: nothing,
                  error: t('words.titleError'),
                }}
              >
                <p>{t('words.countInHelp')}</p>
              </AdaptiveDialog>
            </>
          )}
        </Live>
      </Specimen>
      <Specimen name="NameDialog">
        <Live start={{ open: false, name: '' }}>
          {(now, set) => (
            <>
              {opener((open) => set({ ...now, open }))}
              <NameDialog
                open={now.open}
                onOpenChange={(open) => set({ ...now, open })}
                title={t('words.newPlaylist')}
                nameLabel={t('words.title')}
                name={now.name}
                onName={(name) => set({ ...now, name })}
                submitLabel={t('words.create')}
                onSubmit={() => set({ open: false, name: '' })}
              />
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
      <Specimen name="VersionsWindow">
        <Live start={false}>
          {(open, set) => (
            <>
              {opener(set)}
              <VersionsWindow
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
