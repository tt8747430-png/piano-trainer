import { PageSection } from '@piano/ui'
import parts from 'virtual:kit-options'
import { useTranslation } from 'react-i18next'
import { choicesBeside, GROUPS, groupOf, type ComponentName } from '../model/pages'
import { PageLink } from './PageLink'
import { ShownComponent } from './ShownComponent'

type Option = NonNullable<(typeof parts)[string]>['options'][number]

const typeSaid = ({ type, values }: Option) =>
  values && /^\w+$/.test(type)
    ? values.map((each) => (typeof each === 'string' ? `'${each}'` : each)).join(' | ')
    : type

function Options({ options }: { options: readonly Option[] }) {
  const { t } = useTranslation('design')
  return (
    <table className="w-full text-start max-md:block">
      <thead className="max-md:sr-only">
        <tr className="border-b border-border text-sm text-muted-foreground *:py-2 *:pe-6 *:text-start *:font-medium">
          <th scope="col">{t('options.name')}</th>
          <th scope="col">{t('options.type')}</th>
          <th scope="col">{t('options.preset')}</th>
        </tr>
      </thead>
      <tbody className="font-mono text-sm max-md:block">
        {options.map(({ name, required, preset, ...option }) => (
          <tr
            key={name}
            className="border-b border-border *:py-3 *:pe-6 *:text-start *:align-baseline max-md:flex max-md:flex-col max-md:gap-1 max-md:py-3 max-md:*:p-0"
          >
            <th scope="row" className="font-semibold whitespace-nowrap">
              {name}
              {required ? (
                <span className="ps-2 font-sans font-normal text-muted-foreground">
                  {t('options.required')}
                </span>
              ) : null}
            </th>
            <td className="wrap-anywhere text-tint-sky-text">
              {typeSaid({ name, required, ...option })}
            </td>
            <td className="text-muted-foreground max-md:empty:hidden md:whitespace-nowrap">
              {preset === undefined ? null : (
                <>
                  <span className="font-sans md:hidden">{t('options.presetIs')} </span>
                  {preset}
                </>
              )}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

export function ComponentPage({ name }: { name: ComponentName }) {
  const { t } = useTranslation('design')
  const part = parts[name]
  const group = groupOf(name)
  const choices = choicesBeside(name)
  return (
    <>
      <PageSection id="examples" title={t('parts.examples')}>
        <ShownComponent name={name} />
      </PageSection>
      {choices.length > 0 ? (
        <PageSection id="choose" title={t('parts.choose')}>
          <ul>
            {choices.map((each) => (
              <li key={each} className="flex border-b border-border">
                <PageLink
                  page={each}
                  className="-mx-2 grid min-h-11 flex-1 items-baseline gap-x-6 rounded-control px-2 py-3 hover:bg-muted sm:grid-cols-[11rem_1fr]"
                >
                  <span className={each === name ? 'font-semibold' : 'font-semibold text-link'}>
                    {each}
                  </span>
                  <span className="text-muted-foreground">{t(`when.${each}`)}</span>
                </PageLink>
              </li>
            ))}
          </ul>
        </PageSection>
      ) : null}
      {part && part.options.length > 0 ? (
        <PageSection id="options" title={t('parts.options')}>
          <Options options={part.options} />
        </PageSection>
      ) : null}
      {group ? (
        <PageSection id="related" title={t('parts.related')}>
          <ul className="grid gap-x-8 sm:grid-cols-2">
            {GROUPS[group]
              .filter((other) => other !== name)
              .map((other) => (
                <li key={other} className="flex border-b border-border">
                  <PageLink page={other} className="flex flex-1 flex-col py-3 hover:bg-muted">
                    <span className="font-semibold">{other}</span>
                    <span className="text-sm text-muted-foreground">{t(`about.${other}`)}</span>
                  </PageLink>
                </li>
              ))}
          </ul>
        </PageSection>
      ) : null}
    </>
  )
}
