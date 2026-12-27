import parts from 'virtual:kit-options'
import { useTranslation } from 'react-i18next'
import { GROUPS, groupOf, type ComponentName } from '../model/pages'
import { Code } from './Code'
import { PageLink } from './PageLink'
import { Section } from './Section'
import { ShownComponent } from './ShownComponent'

type Option = NonNullable<(typeof parts)[string]>['options'][number]

function Options({ options }: { options: readonly Option[] }) {
  const { t } = useTranslation('design')
  return (
    <table className="w-full text-start max-md:block">
      <thead className="max-md:sr-only">
        <tr className="border-b border-border text-footnote text-muted-foreground *:py-2 *:pe-6 *:text-start *:font-medium">
          <th scope="col">{t('options.name')}</th>
          <th scope="col">{t('options.type')}</th>
          <th scope="col">{t('options.preset')}</th>
        </tr>
      </thead>
      <tbody className="font-mono text-footnote max-md:block">
        {options.map(({ name, type, required, preset }) => (
          <tr
            key={name}
            className="border-b border-hairline *:py-3 *:pe-6 *:text-start *:align-baseline max-md:flex max-md:flex-col max-md:gap-1 max-md:py-3 max-md:*:p-0"
          >
            <th scope="row" className="font-semibold whitespace-nowrap">
              {name}
              {required ? (
                <span className="ps-2 font-sans font-normal text-muted-foreground">
                  {t('options.required')}
                </span>
              ) : null}
            </th>
            <td className="wrap-anywhere text-on-paint-sky">{type}</td>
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
  return (
    <>
      <Section id="examples" title={t('parts.examples')}>
        <ShownComponent name={name} />
      </Section>
      {part ? (
        <Section id="import" title={t('parts.import')}>
          <div className="overflow-hidden rounded-control border border-border">
            <Code code={`import { ${name} } from '${part.from}'`} />
          </div>
        </Section>
      ) : null}
      {part && part.options.length > 0 ? (
        <Section id="options" title={t('parts.options')}>
          <Options options={part.options} />
        </Section>
      ) : null}
      {group ? (
        <Section id="related" title={t(`pages.${group}.title`)}>
          <ul className="grid gap-x-8 sm:grid-cols-2">
            {GROUPS[group]
              .filter((other) => other !== name)
              .map((other) => (
                <li key={other} className="flex border-b border-hairline">
                  <PageLink page={other} className="flex flex-1 flex-col py-3 hover:bg-muted">
                    <span className="font-semibold">{other}</span>
                    <span className="text-sm text-muted-foreground">{t(`about.${other}`)}</span>
                  </PageLink>
                </li>
              ))}
          </ul>
        </Section>
      ) : null}
    </>
  )
}
