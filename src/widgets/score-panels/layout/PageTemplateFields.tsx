import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  isBuiltInTemplate,
  isInsertedPage,
  knownTemplates,
  ownTemplateOf,
  PAGES_MOST,
  templateById,
  templateIdOf,
  withInsertedPage,
  withoutInsertedPage,
  withOverride,
  type PageTemplate,
} from '@piano/music/notation'
import { Button, Group, Picker, Row, Stepper } from '@piano/ui'
import { useLayoutEdit } from './layout-edit'
import { SectionRows } from './LayoutSection'

export function PageTemplateFields() {
  const { t } = useTranslation('editor')
  const { format, change } = useLayoutEdit()
  const pages = format?.pages
  const [page, setPage] = useState(1)
  const nameOf = (template: PageTemplate) =>
    isBuiltInTemplate(template.id)
      ? t(`layout.pageTemplates.${template.id}`)
      : (template.name ?? template.id)
  const overrides = Object.entries(pages?.overrides ?? {})
    .map(([number, { template }]) => ({ number: Number(number), template }))
    .toSorted((a, b) => a.number - b.number)
  const insertAt = (at: number) => {
    change({ pages: withInsertedPage(pages, at) ?? {} })
    setPage(at)
  }
  return (
    <Group tag="h4" surface="bare" title={t('layout.pageTemplate')}>
      <SectionRows>
        <Row
          as="static"
          title={t('layout.pageNumber')}
          control={
            <Stepper
              label={t('layout.pageNumber')}
              value={page}
              min={1}
              max={PAGES_MOST}
              onChange={setPage}
              decrease={t('layout.pageBefore')}
              increase={t('layout.pageAfter')}
            />
          }
        />
      </SectionRows>
      <Picker
        look="bare"
        label={t('layout.pageTemplate')}
        value={templateIdOf(pages, page)}
        options={knownTemplates(pages).map((template) => ({
          value: template.id,
          label: nameOf(template),
        }))}
        onChange={(template) => change({ pages: withOverride(pages, page, template) ?? {} })}
      />
      <div className="flex flex-col gap-2">
        <Button tone="quiet" onClick={() => insertAt(page)}>
          {t('layout.insertPageBefore')}
        </Button>
        <Button
          tone="quiet"
          reason={page === PAGES_MOST ? t('layout.pagesMost', { count: PAGES_MOST }) : undefined}
          onClick={() => insertAt(page + 1)}
        >
          {t('layout.insertPageAfter')}
        </Button>
      </div>
      {overrides.length === 0 ? (
        <p className="text-muted-foreground">{t('layout.noPageOverrides')}</p>
      ) : (
        <SectionRows>
          {overrides.map(({ number, template }) => {
            const inserted = isInsertedPage(pages, number)
            const without = inserted
              ? withoutInsertedPage(pages, number)
              : withOverride(pages, number, ownTemplateOf(number))
            return (
              <Row
                as="static"
                key={number}
                title={t('layout.pageOverride', {
                  n: number,
                  template: nameOf(templateById(pages, template)),
                })}
                control={
                  <Button tone="ghost" onClick={() => change({ pages: without ?? {} })}>
                    {t(inserted ? 'layout.removeInsertedPage' : 'layout.removePageOverride')}
                  </Button>
                }
              />
            )
          })}
        </SectionRows>
      )}
    </Group>
  )
}
