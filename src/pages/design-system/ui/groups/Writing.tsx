import { PageSection } from '@piano/ui'
import { Check, X } from 'lucide-react'
import { useTranslation } from 'react-i18next'

const PARTS = ['buttons', 'messages', 'figures'] as const
const RULES = {
  buttons: ['verb', 'case', 'same'],
  messages: ['error', 'empty', 'done'],
  figures: ['numerals', 'units'],
} as const

export function Writing() {
  const { t } = useTranslation('design')
  return PARTS.map((part) => (
    <PageSection key={part} id={part} title={t(`parts.${part}`)}>
      <ul className="flex flex-col">
        {RULES[part].map((rule) => (
          <li
            key={rule}
            className="grid gap-x-8 gap-y-3 border-b border-hairline py-6 first:pt-0 md:grid-cols-3"
          >
            <p className="font-semibold text-pretty">{t(`writing.${rule}.rule`)}</p>
            <p className="flex gap-2">
              <Check
                aria-label={t('writing.write')}
                className="mt-0.5 size-5 shrink-0 text-success"
              />
              <span className="min-w-0">{t(`writing.${rule}.write`)}</span>
            </p>
            <p className="flex gap-2 text-muted-foreground">
              <X
                aria-label={t('writing.avoid')}
                className="mt-0.5 size-5 shrink-0 text-destructive"
              />
              <span className="min-w-0">{t(`writing.${rule}.avoid`)}</span>
            </p>
          </li>
        ))}
      </ul>
    </PageSection>
  ))
}
