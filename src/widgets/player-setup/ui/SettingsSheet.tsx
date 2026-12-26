import { use, useState, type ReactElement, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { BackButton, Group, type Paint, RailPanel, Row, Sheet, SheetContent } from '@/shared/ui'
import { SetupTrigger } from './SetupTrigger'
import {
  SettingsPanelContext,
  useSettingsExtras,
  type SettingsAct,
  type SettingsRow,
} from './setup-extras'

const PAGE_ORDER: readonly string[] = [
  'transpose',
  'version',
  'display',
  'playback',
  'hands',
  'staves',
  'accompaniment',
  'piano',
]
const PAGE_PAINT: Readonly<Record<string, Paint>> = {
  transpose: 'yellow',
  version: 'lilac',
  display: 'lilac',
  playback: 'grass',
  hands: 'sand',
  staves: 'sky',
  accompaniment: 'yellow',
  piano: 'sand',
}
const rank = (row: SettingsRow) => {
  const at = PAGE_ORDER.indexOf(row.id)
  return at === -1 ? PAGE_ORDER.length : at
}

interface InnerPage {
  readonly title: string
  readonly content: ReactNode
  readonly onBack: () => void
}

export function SettingsSheet({
  page,
  onPage,
  inner,
  music = [],
  children,
}: {
  page: string
  onPage: (page: string) => void
  inner?: InnerPage | null | undefined
  music?: readonly SettingsRow[]
  children?: ReactNode
}) {
  const { t } = useTranslation('player')
  const { head, pages, links = [], acts } = useSettingsExtras()
  const [open, setOpen] = useState(false)
  const extra = pages.find((each) => each.id === page)
  const rows: readonly (SettingsRow & { readonly render?: ReactElement })[] = [
    ...music,
    ...pages,
    ...links,
  ].sort((a, b) => rank(a) - rank(b))
  const actsIn = (group: SettingsAct['group']) => acts.filter((each) => each.group === group)
  const act = ({ key, label, icon, disabled, reason, onSelect }: SettingsAct) => (
    <Row
      key={key}
      title={label}
      icon={icon}
      paint="sand"
      disabled={disabled}
      reason={reason}
      onClick={() => {
        setOpen(false)
        onPage('main')
        onSelect()
      }}
    />
  )
  const title =
    page === 'main'
      ? t('settingsPage.open')
      : (extra?.label ?? inner?.title ?? t('settingsPage.open'))
  const panel = use(SettingsPanelContext)
  const back =
    page === 'main' ? undefined : extra ? (
      <BackButton onClick={() => onPage('main')} />
    ) : inner ? (
      <BackButton onClick={inner.onBack} />
    ) : undefined
  if (panel) {
    const body =
      page === 'main' ? (
        <>
          {children}
          {music.length > 0 ? (
            <Group>
              {music.map(({ id, label, icon, value }) => (
                <Row
                  key={id}
                  title={label}
                  value={value}
                  icon={icon}
                  paint={PAGE_PAINT[id] ?? 'sky'}
                  opens
                  onClick={() => onPage(id)}
                />
              ))}
            </Group>
          ) : null}
        </>
      ) : (
        (inner?.content ?? null)
      )
    return panel.onFold ? (
      <RailPanel
        title={page === 'main' ? panel.title : title}
        back={back}
        acts={page === 'main' ? panel.acts : undefined}
        onFold={panel.onFold}
      >
        {body}
      </RailPanel>
    ) : (
      <div className="flex flex-col gap-4">
        {back ? (
          <div className="flex items-center gap-2">
            {back}
            <h3 className="font-sans text-subhead font-semibold">{title}</h3>
          </div>
        ) : null}
        {body}
      </div>
    )
  }
  return (
    <Sheet
      beside
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        if (!next) onPage('main')
      }}
    >
      <SetupTrigger />
      <SheetContent title={title} back={back}>
        {page === 'main' ? (
          <div className="flex flex-col gap-5">
            {head}
            {children}
            {rows.length > 0 || actsIn('play').length > 0 ? (
              <Group>
                {rows.map(({ id, label, icon, value, render }) =>
                  render ? (
                    <Row
                      key={id}
                      as="link"
                      title={label}
                      value={value}
                      icon={icon}
                      paint={PAGE_PAINT[id] ?? 'sky'}
                      render={render}
                    />
                  ) : (
                    <Row
                      key={id}
                      title={label}
                      value={value}
                      icon={icon}
                      paint={PAGE_PAINT[id] ?? 'sky'}
                      opens
                      onClick={() => onPage(id)}
                    />
                  ),
                )}
                {actsIn('play').map(act)}
              </Group>
            ) : null}
            {(['song', 'share'] as const).map((group) =>
              actsIn(group).length > 0 ? (
                <Group key={group} title={t(`settingsPage.${group}Group`)}>
                  {actsIn(group).map(act)}
                </Group>
              ) : null,
            )}
          </div>
        ) : extra ? (
          extra.content
        ) : (
          inner?.content
        )}
      </SheetContent>
    </Sheet>
  )
}
