import { declaration, written } from '../../model/code-of'
import { useTranslation } from 'react-i18next'
import {
  Choice,
  askName,
  confirm,
  Dialog,
  Row,
  SearchBox,
  Sheet,
  PublishedVersionsDialog,
  Field,
  Group,
  Button,
} from '@piano/ui'
import { Live, Show, Specimen } from '../Specimen'

const KEPT = [
  { version: '3', publishedAt: '2026-12-12T10:00:00Z' },
  { version: '2', publishedAt: '2026-11-04T10:00:00Z' },
]
const keptVersions = written(
  () => Promise.resolve({ ok: true as const, value: KEPT }),
  '() => Promise.resolve({ ok: true as const, value: kept })',
  declaration((print) => `const kept = ${print(KEPT)}`),
)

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
  const naming = {
    title: t('words.newPlaylist'),
    label: t('words.title'),
    action: t('words.create'),
    save: written(() => null, '() => null'),
  }
  const deleting = {
    title: t('words.deleteTitle'),
    body: t('words.deleteBody'),
    action: t('words.delete'),
  }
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
        <Live
          start={{ level: FIRST_LEVEL, picked: FIRST_LEVEL }}
          wide
          title={t('shows.appliesFromRow')}
        >
          {(now, set) => (
            <Group>
              <Sheet
                laptop="popover"
                width="w-72"
                title={t('words.level')}
                button={
                  <Row as="select" title={t('words.level')} value={t(`words.${now.level}`)} />
                }
                apply={{
                  label: t('words.save'),
                  onApply: () => set({ ...now, level: now.picked }),
                }}
                onOpenChange={(open) => open && set({ ...now, picked: now.level })}
              >
                <Choice
                  look="rows"
                  label={t('words.level')}
                  value={now.picked}
                  options={LEVELS.map((value) => ({ value, label: t(`words.${value}`) }))}
                  onChange={(picked) => set({ ...now, picked })}
                />
              </Sheet>
            </Group>
          )}
        </Live>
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
      <Specimen name="Dialog">
        <Live start={{ open: false, name: t('words.playlist') }}>
          {(now, set) => (
            <>
              {opener((open) => set({ ...now, open }))}
              <Dialog
                open={now.open}
                onOpenChange={(open) => set({ ...now, open })}
                title={t('words.rename')}
                submit={{
                  label: t('words.save'),
                  onSubmit: () => set({ ...now, open: false }),
                  another: { label: t('words.addAnother'), onSubmit: nothing },
                }}
              >
                <Field
                  label={t('words.title')}
                  value={now.name}
                  onChange={(name) => set({ ...now, name })}
                />
              </Dialog>
            </>
          )}
        </Live>
        <Live start={false} title={t('shows.tallPage')}>
          {(open, set) => (
            <>
              {opener(set)}
              <Dialog
                size="tall"
                dismiss="close"
                open={open}
                onOpenChange={set}
                title={t('words.settings')}
              >
                <Group title={t('words.practice')}>
                  <Row title={t('words.tempo')} value="96" />
                </Group>
              </Dialog>
            </>
          )}
        </Live>
        <Live start={{ open: false, text: '' }} title={t('shows.sideColumn')}>
          {(now, set) => (
            <>
              {opener((open) => set({ ...now, open }))}
              <Dialog
                size="large"
                dismiss="done"
                open={now.open}
                onOpenChange={(open) => set({ ...now, open })}
                title={t('words.settings')}
                nav={{
                  label: t('words.settings'),
                  content: (
                    <SearchBox
                      label={t('words.search')}
                      value={now.text}
                      onChange={(text) => set({ ...now, text })}
                    />
                  ),
                }}
              >
                <p>{t('words.countInHelp')}</p>
              </Dialog>
            </>
          )}
        </Live>
        <Live start={false} title={t('shows.backAndError')}>
          {(open, set) => (
            <>
              {opener(set)}
              <Dialog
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
              </Dialog>
            </>
          )}
        </Live>
        <Show title={t('shows.askingName')}>
          <Button
            tone="outline"
            onClick={written(
              () => askName(naming),
              (print) => `() => askName(${print(naming)})`,
              askName,
            )}
          >
            {t('words.newPlaylist')}
          </Button>
        </Show>
        <Show title={t('shows.askingToConfirm')}>
          <Button
            tone="outline"
            onClick={written(
              () => void confirm(deleting),
              (print) => `() => confirm(${print(deleting)})`,
              confirm,
            )}
          >
            {t('words.delete')}
          </Button>
        </Show>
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
                versions={keptVersions}
                onRestore={() => set(false)}
              />
            </>
          )}
        </Live>
      </Specimen>
    </>
  )
}
