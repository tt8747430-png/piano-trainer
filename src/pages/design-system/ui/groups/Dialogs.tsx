import { written } from '../../model/code-of'
import { useTranslation } from 'react-i18next'
import {
  Choice,
  ConfirmDialog,
  AdaptiveDialog,
  Row,
  SearchField,
  Sheet,
  PublishedVersionsDialog,
  type VersionsFound,
  NameDialog,
  TextField,
  Group,
  Button,
} from '@piano/ui'
import { Live, Show, Specimen } from '../Specimen'

const KEPT: VersionsFound = {
  ok: true,
  value: [
    { version: '3', publishedAt: '12.12.2026' },
    { version: '2', publishedAt: '04.11.2026' },
  ],
}
const dateAsGiven = written((at: string) => at, '(at) => at')
const keptVersions = written(() => Promise.resolve(KEPT), '() => Promise.resolve(kept)')

const LEVELS = ['easy', 'medium', 'hard'] as const
const FIRST_LEVEL: (typeof LEVELS)[number] = 'easy'
const nothing = () => undefined

export function Dialogs() {
  const { t } = useTranslation('design')
  const opener = (set: (open: boolean) => void) => (
    <Button tone="outline" onClick={() => set(true)}>
      {t('words.open')}
    </Button>
  )
  return (
    <>
      <Specimen name="Sheet">
        <Show>
          <Sheet
            title={t('words.settings')}
            button={<Button tone="outline">{t('words.settings')}</Button>}
          >
            <p>{t('words.titleNote')}</p>
          </Sheet>
        </Show>
        <Live start={FIRST_LEVEL} title={t('shows.besideButton')}>
          {(level, set) => (
            <Sheet
              laptop="popover"
              width="w-72"
              title={t('words.level')}
              button={<Button tone="outline">{t(`words.${level}`)}</Button>}
            >
              <Choice
                look="rows"
                label={t('words.level')}
                value={level}
                options={LEVELS.map((value) => ({ value, label: t(`words.${value}`) }))}
                onChange={set}
              />
            </Sheet>
          )}
        </Live>
        <Show wide title={t('shows.appliesFromRow')}>
          <Group>
            <Sheet
              laptop="popover"
              width="w-72"
              title={t('words.countIn')}
              button={<Row as="select" title={t('words.countIn')} value={t('words.easy')} />}
              apply={{ label: t('words.save'), onApply: nothing }}
            >
              <p>{t('words.countInHelp')}</p>
            </Sheet>
          </Group>
        </Show>
        <Show title={t('shows.atSide')}>
          <Sheet
            laptop="side"
            title={t('words.settings')}
            button={<Button tone="outline">{t('words.open')}</Button>}
          >
            <p>{t('words.titleNote')}</p>
          </Sheet>
        </Show>
        <Show title={t('shows.doublePress')}>
          <Sheet
            laptop="popover"
            opens="double-press"
            title={t('words.tempo')}
            button={<Button tone="outline">{t('words.tempo')}</Button>}
          >
            <p>{t('words.countInHelp')}</p>
          </Sheet>
        </Show>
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
        <Live start={false} title={t('shows.tallPage')}>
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
        <Live start={false} title={t('shows.sideColumn')}>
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
        <Live start={false} title={t('shows.backAndError')}>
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
      <Specimen name="PublishedVersionsDialog">
        <Live start={false}>
          {(open, set) => (
            <>
              {opener(set)}
              <PublishedVersionsDialog
                open={open}
                onOpenChange={set}
                title={t('words.song')}
                busy={false}
                versions={keptVersions}
                dateSaid={dateAsGiven}
                onRestore={() => set(false)}
              />
            </>
          )}
        </Live>
      </Specimen>
    </>
  )
}
