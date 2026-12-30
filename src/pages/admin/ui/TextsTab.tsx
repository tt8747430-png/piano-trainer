import { Link } from '@tanstack/react-router'
import { useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { SOURCE_TABLES_MISSING, type TextListing } from '@/shared/api/content-sources'
import { isLocalText } from '@/shared/i18n'
import { createVisitMemory, createVisitState, useLoaded } from '@/shared/lib'
import { catalogCounts } from '@/shared/lib/content-source'
import { useContentSources } from '@/shared/lib/content-sources'
import { Button, Group, Row, SearchBox, StatusMessage } from '@piano/ui'
import { LOCALES, queryMatcher } from '@piano/ui/lib'
import { useContentWords } from '../model/use-content-words'
import { ADMIN_PICTURES } from '@/widgets/settings-screen'
import { LoadedState } from './LoadedState'
import { NotSetUp } from './NotSetUp'

const VISITS = createVisitMemory<readonly TextListing[]>()
const useQuery = createVisitState<string>()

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
  const { t } = useTranslation(['admin', 'common'])
  const sources = useContentSources()
  const load = useCallback(() => sources.list(), [sources])
  const { loaded, reload } = useLoaded(load, { memory: VISITS, source: sources })
  const statesOf = useStates()
  const wordsOf = useContentWords()
  const [query, setQuery] = useQuery('texts', '')
  const namesOf = (text: TextListing) => {
    const { title } = text
    return [
      wordsOf(text).title,
      text.id,
      ...(isLocalText(title) ? LOCALES.map((locale) => title[locale]) : []),
    ]
  }
  if (loaded.kind === 'failed' && loaded.code === SOURCE_TABLES_MISSING)
    return <NotSetUp onAgain={reload} />
  return (
    <LoadedState loaded={loaded} reload={reload}>
      {(texts) => {
        if (texts.length === 0)
          return <StatusMessage icon={ADMIN_PICTURES.texts.icon} title={t('texts.none')} />
        const found = texts.filter(queryMatcher(texts, namesOf, query))
        return (
          <div className="flex flex-col gap-3">
            <SearchBox value={query} onChange={setQuery} label={t('texts.search')} />
            {found.length === 0 ? (
              <StatusMessage
                kind="no-match"
                title={t('texts.noneFor', { query: query.trim() })}
                action={
                  <Button tone="outline" onClick={() => setQuery('')} size="large">
                    {t('common:clearSearch')}
                  </Button>
                }
              />
            ) : (
              <Group>
                {found.map((text) => (
                  <Row
                    key={`${text.kind} ${text.id}`}
                    as="link"
                    size="place"
                    {...wordsOf(text, statesOf(text))}
                    render={
                      <Link
                        to="/admin/texts/$kind/$textId"
                        params={{ kind: text.kind, textId: text.id }}
                      />
                    }
                  />
                ))}
              </Group>
            )}
          </div>
        )
      }}
    </LoadedState>
  )
}
