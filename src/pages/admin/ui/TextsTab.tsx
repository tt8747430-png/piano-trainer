import { useLocale } from '@piano/ui/lib'
import { Link } from '@tanstack/react-router'
import { useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { SOURCE_TABLES_MISSING, type TextListing } from '@/shared/api/content-sources'
import { isLocalText, localText } from '@/shared/i18n'
import { createVisitMemory, useLoaded } from '@/shared/lib'
import { catalogCounts } from '@/shared/lib/content-source'
import { useContentSources } from '@/shared/lib/content-sources'
import { Badge, Group, Row } from '@piano/ui'
import { LoadedState } from './LoadedState'
import { NotSetUp } from './NotSetUp'

const VISITS = createVisitMemory<readonly TextListing[]>()

function useStates() {
  const { t } = useTranslation('admin')
  return ({ catalogs }: TextListing): string => {
    if (!catalogs.ru) return t('texts.notMarkdown')
    const { untranslated, fuzzy } = catalogCounts(catalogs.ru)
    if (untranslated + fuzzy === 0) return t('texts.allTranslated')
    const states = [
      ...(untranslated > 0 ? [t('texts.untranslated', { count: untranslated })] : []),
      ...(fuzzy > 0 ? [t('texts.fuzzy', { count: fuzzy })] : []),
    ]
    return t('texts.russianStates', { states: states.join(' · ') })
  }
}

export function TextsTab() {
  const { t } = useTranslation('admin')
  const locale = useLocale()
  const sources = useContentSources()
  const load = useCallback(() => sources.list(), [sources])
  const { loaded, reload } = useLoaded(load, { memory: VISITS, source: sources })
  const statesOf = useStates()
  const nameOf = ({ title, id }: TextListing) => {
    const name = isLocalText(title)
      ? localText(title, locale)
      : typeof title === 'string'
        ? title
        : ''
    return name.trim() || id
  }
  if (loaded.kind === 'failed' && loaded.code === SOURCE_TABLES_MISSING)
    return <NotSetUp onAgain={reload} />
  return (
    <LoadedState loaded={loaded} reload={reload}>
      {(texts) =>
        texts.length === 0 ? (
          <p className="text-muted-foreground">{t('texts.none')}</p>
        ) : (
          <Group>
            {texts.map((text) => (
              <Row
                key={`${text.kind} ${text.id}`}
                as="link"
                size="place"
                title={nameOf(text)}
                detail={statesOf(text)}
                lead={
                  <span className="flex min-w-20">
                    <Badge>{t(`drafts.kinds.${text.kind}`)}</Badge>
                  </span>
                }
                render={
                  <Link
                    to="/admin/texts/$kind/$textId"
                    params={{ kind: text.kind, textId: text.id }}
                  />
                }
              />
            ))}
          </Group>
        )
      }
    </LoadedState>
  )
}
