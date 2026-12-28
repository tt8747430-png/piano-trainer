import { PageSection } from '@piano/ui'
import { Button } from '@piano/ui/primitives/button'
import { Input } from '@piano/ui/primitives/input'
import { Spinner } from '@piano/ui/primitives/spinner'
import { useLayoutEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { FORCED, FORCED_STATES, statesShownBy } from '../forced-states'

const STATES = ['rest', ...FORCED_STATES, 'chosen', 'disabled', 'waiting'] as const
type State = (typeof STATES)[number]

const LOOKS = ['default', 'outline', 'tool'] as const
const CHOSEN_LOOKS = ['bar', 'tool'] as const
const FIELD_STATES: readonly State[] = ['rest', 'hover', 'focus', 'disabled']

const forcedBy = (state: State) =>
  FORCED_STATES.some((each) => each === state) ? { [FORCED]: state } : {}

export function States() {
  const { t } = useTranslation('design')
  const table = useRef<HTMLTableElement>(null)
  useLayoutEffect(() => {
    if (table.current) statesShownBy(table.current)
  }, [])
  return (
    <PageSection id="everyState" title={t('parts.everyState')}>
      <p className="-mt-4 max-w-prose text-muted-foreground">{t('states.note')}</p>
      <table ref={table} className="w-full text-start max-md:block">
        <tbody className="max-md:block">
          {STATES.map((state) => (
            <tr
              key={state}
              className="border-b border-hairline *:py-4 *:pe-6 *:text-start max-md:flex max-md:flex-col max-md:py-3 max-md:*:py-1"
            >
              <th scope="row" className="font-normal md:w-64">
                <span className="block font-semibold">{t(`states.names.${state}`)}</span>
                <span className="block text-sm text-pretty text-muted-foreground">
                  {t(`states.use.${state}`)}
                </span>
              </th>
              <td>
                <div className="flex flex-wrap items-center gap-3">
                  {(state === 'chosen' ? CHOSEN_LOOKS : LOOKS).map((look) => (
                    <Button
                      key={look}
                      variant={look}
                      disabled={state === 'disabled'}
                      aria-busy={state === 'waiting' ? true : undefined}
                      aria-pressed={state === 'chosen' ? true : undefined}
                      {...forcedBy(state)}
                    >
                      {state === 'waiting' ? <Spinner data-icon="inline-start" /> : null}
                      {t('states.sample')}
                    </Button>
                  ))}
                  {FIELD_STATES.some((each) => each === state) ? (
                    <Input
                      aria-label={t('states.sample')}
                      defaultValue={t('states.sample')}
                      disabled={state === 'disabled'}
                      className="w-28"
                      {...forcedBy(state)}
                    />
                  ) : null}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </PageSection>
  )
}
