import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { documentOf } from '@/entities/document'
import { useLocale } from '@/shared/i18n'
import { unbroken } from '@/shared/lib'
import { BackButton, ScreenHeader, SearchField } from '@/shared/ui'
import { glossaryLetters } from '../model/glossary'

const letterId = (letter: string) => `letter-${letter}`

export function GlossaryPage() {
  const { t } = useTranslation('learn')
  const locale = useLocale()
  const [query, setQuery] = useState('')
  const letters = glossaryLetters(documentOf('glossary').sections, locale, query)
  return (
    <div className="flex flex-col gap-4 pb-24">
      <ScreenHeader title={t('glossary.title')} large back={<BackButton />} />
      <SearchField
        label={t('glossary.searchLabel')}
        hint={t('glossary.search')}
        value={query}
        onChange={setQuery}
      />
      {letters.length === 0 ? (
        <p role="status" className="py-12 text-center text-subhead text-muted-foreground">
          {t('glossary.none')}
        </p>
      ) : (
        <div className="grid grid-cols-[minmax(0,1fr)] gap-x-10 lg:grid-cols-[minmax(0,1fr)_2.5rem]">
          {query.trim() === '' ? (
            <nav
              aria-label={t('glossary.letters')}
              className="sticky top-screen-bar z-dock -mx-gutter flex overflow-x-auto bg-background/90 px-gutter py-2 backdrop-blur [scroll-target-group:auto] [scrollbar-width:none] lg:order-2 lg:mx-0 lg:h-fit lg:max-h-[calc(100dvh-11rem)] lg:flex-col lg:overflow-x-hidden lg:overflow-y-auto lg:px-0 lg:top-24"
            >
              {letters.map(({ letter }) => (
                <a
                  key={letter}
                  href={`#${letterId(letter)}`}
                  className="grid size-11 shrink-0 lg:size-10 lg:min-h-6 lg:shrink place-items-center rounded-pill font-display text-lg font-semibold text-muted-foreground hover:bg-muted [&:target-current]:bg-foreground [&:target-current]:text-background"
                >
                  {letter}
                </a>
              ))}
            </nav>
          ) : null}
          <div className="flex flex-col">
            {letters.map(({ letter, terms }) => (
              <section
                key={letter}
                id={letterId(letter)}
                tabIndex={-1}
                aria-labelledby={`${letterId(letter)}-heading`}
                className="scroll-mt-16 outline-none"
              >
                <h2
                  id={`${letterId(letter)}-heading`}
                  className="mt-8 border-b border-(--hairline) pb-1 font-display text-5xl leading-none font-semibold text-muted-foreground"
                >
                  {letter}
                </h2>
                <dl className="flex flex-col">
                  {terms.map((term) => (
                    <div
                      key={term.id}
                      id={term.id}
                      className="grid scroll-mt-20 grid-cols-[minmax(0,1fr)] gap-1 border-b border-(--hairline) py-4 target:bg-muted/60 sm:grid-cols-[14rem_minmax(0,1fr)] sm:gap-6"
                    >
                      <dt className="flex min-w-0 flex-col">
                        <span className="font-display text-xl font-semibold text-balance wrap-break-word hyphens-long-words">
                          {term.term}
                        </span>
                        {term.other !== term.term ? (
                          <span
                            lang={locale === 'ru' ? 'en' : 'ru'}
                            className="text-sm text-muted-foreground"
                          >
                            {term.other}
                          </span>
                        ) : null}
                      </dt>
                      <dd className="max-w-[60ch] text-lg/[1.5] text-pretty wrap-break-word hyphens-long-words">
                        {unbroken(term.meaning)}
                      </dd>
                    </div>
                  ))}
                </dl>
              </section>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
