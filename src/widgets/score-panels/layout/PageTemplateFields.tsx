import { useEffect, useEffectEvent, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  copiedTemplate,
  isBuiltInTemplate,
  isChangedTemplate,
  isInsertedPage,
  knownTemplates,
  movedFrame,
  ownTemplateOf,
  PAGES_MOST,
  pageTemplateOf,
  TEMPLATE_NAME_MOST,
  TEMPLATES_MOST,
  templateById,
  templateIdOf,
  withFrame,
  withInsertedPage,
  withoutInsertedPage,
  withOverride,
  withoutTemplate,
  withTemplate,
  type FrameMoved,
  type PageTemplate,
} from '@piano/music/notation'
import { useFramesInHand, usePageToShow, useScoreEditorContext } from '@/features/edit-score'
import { Button, Group, Picker, Row, Stepper } from '@piano/ui'
import { KeptField } from './KeptField'
import { useLayoutEdit } from './layout-edit'
import { TemplateFrames } from './TemplateFrames'

export function PageTemplateFields() {
  const { t } = useTranslation('editor')
  const { format, change } = useLayoutEdit()
  const pages = format?.pages
  const [page, setPage] = useState(1)
  const { store } = useScoreEditorContext()
  const showPage = usePageToShow((state) => state.show)
  const caretAt = usePageToShow((state) => state.caretAt)
  useEffect(() => {
    const left = store.subscribe((state) => caretAt(state))
    return () => {
      left()
      caretAt(null)
    }
  }, [store, caretAt])
  const goTo = (at: number) => {
    setPage(at)
    showPage(at, store.getState())
  }
  const nameOf = (template: PageTemplate) =>
    isBuiltInTemplate(template.id)
      ? t(`layout.pageTemplates.${template.id}`)
      : (template.name ?? template.id)
  const overrides = Object.entries(pages?.overrides ?? {})
    .map(([number, { template }]) => ({ number: Number(number), template }))
    .toSorted((a, b) => a.number - b.number)
  const insertAt = (at: number) => {
    change({ pages: withInsertedPage(pages, at) ?? {} })
    goTo(at)
  }
  const template = pageTemplateOf(pages, page)
  const builtIn = isBuiltInTemplate(template.id)
  const templates = knownTemplates(pages)
  const addTemplate = () => {
    const taken = new Set(templates.map(nameOf))
    const [name = ''] = Array.from({ length: templates.length + 1 }, (_, at) =>
      t('layout.templateName', { n: at + 1 }),
    ).filter((each) => !taken.has(each))
    const added = copiedTemplate(pages, template, name)
    change({ pages: withOverride(withTemplate(pages, added), page, added.id) ?? {} })
  }
  const moveFrame = useEffectEvent<FrameMoved>((at, id, move, drawn, area) => {
    const of = pageTemplateOf(pages, at)
    const frame = of.frames.find((each) => each.id === id)
    if (!frame) return
    const moved = withFrame(of, movedFrame(frame, move, area, drawn))
    setPage(at)
    change({ pages: withTemplate(pages, moved) })
  })
  const take = useFramesInHand((state) => state.take)
  useEffect(() => {
    take((...moved) => moveFrame(...moved))
    return () => take(null)
  }, [take])
  const dropTemplate = () => change({ pages: withoutTemplate(pages, template.id) ?? {} })
  return (
    <>
      <Group level="field" tag="h4" surface="bare" title={t('layout.pageTemplate')}>
        <div className="flex min-h-11 items-center justify-between gap-3 lg:min-h-10">
          <span className="min-w-0">{t('layout.pageNumber')}</span>
          <Stepper
            label={t('layout.pageNumber')}
            value={page}
            min={1}
            max={PAGES_MOST}
            onChange={goTo}
            decrease={t('layout.pageBefore')}
            increase={t('layout.pageAfter')}
          />
        </div>

        <Picker
          look="bare"
          label={t('layout.pageTemplate')}
          value={templateIdOf(pages, page)}
          options={templates.map((each) => ({
            value: each.id,
            label: nameOf(each),
          }))}
          onChange={(chosen) => change({ pages: withOverride(pages, page, chosen) ?? {} })}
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
          <Group>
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
          </Group>
        )}
      </Group>
      <Group
        level="field"
        tag="h4"
        surface="bare"
        title={t('layout.templateFrames', { template: nameOf(template) })}
      >
        {builtIn ? null : (
          <KeptField
            required
            label={t('layout.templateNamed')}
            value={nameOf(template)}
            maxLength={TEMPLATE_NAME_MOST}
            onKeep={(name) => change({ pages: withTemplate(pages, { ...template, name }) })}
          />
        )}
        <TemplateFrames
          key={template.id}
          template={template}
          onChange={(changed) => change({ pages: withTemplate(pages, changed) })}
        />
        <div className="flex flex-col gap-2">
          <Button
            tone="quiet"
            reason={
              (pages?.templates?.length ?? 0) >= TEMPLATES_MOST
                ? t('layout.templatesMost', { count: TEMPLATES_MOST })
                : undefined
            }
            onClick={addTemplate}
          >
            {t('layout.newTemplate')}
          </Button>
          {isChangedTemplate(pages, template.id) ? (
            <Button tone={builtIn ? 'ghost' : 'destructive-ghost'} onClick={dropTemplate}>
              {t(builtIn ? 'layout.resetTemplate' : 'layout.deleteTemplate')}
            </Button>
          ) : null}
        </div>
      </Group>
    </>
  )
}
