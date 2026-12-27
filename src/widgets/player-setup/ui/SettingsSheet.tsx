import { use, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { BackButton } from '@/shared/ui'
import { Group, RailPanel, Row, Sheet, SheetContent } from '@piano/ui'
import { SetupTrigger } from './SetupTrigger'
import { SettingsPanelContext, useSettingsExtras } from './setup-extras'

interface InnerPage {
  readonly title: string
  readonly content: ReactNode
  readonly onBack: () => void
}

export function SettingsSheet({
  page,
  onPage,
  inner,
  children,
}: {
  page: string
  onPage: (page: string) => void
  inner?: InnerPage | null | undefined
  children?: ReactNode
}) {
  const { t } = useTranslation('player')
  const { head, pages } = useSettingsExtras()
  const [open, setOpen] = useState(false)
  const extra = pages.find((each) => each.id === page)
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
    const body = page === 'main' ? children : (inner?.content ?? null)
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
            {pages.length > 0 ? (
              <Group>
                {pages.map(({ id, label, icon, value }) => (
                  <Row
                    key={id}
                    title={label}
                    value={value}
                    icon={icon}
                    paint="grass"
                    opens
                    onClick={() => onPage(id)}
                  />
                ))}
              </Group>
            ) : null}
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
