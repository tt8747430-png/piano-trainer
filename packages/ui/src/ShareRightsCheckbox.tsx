import { useRender } from '@base-ui/react/use-render'
import type { ReactElement } from 'react'
import { useTranslation } from 'react-i18next'
import { Checkbox } from './primitives/checkbox'

export function ShareRightsCheckbox({
  checked,
  onChange,
  terms,
}: {
  checked: boolean
  onChange: (checked: boolean) => void
  terms: ReactElement
}) {
  const { t } = useTranslation('songs')
  const link = useRender({
    render: terms,
    props: {
      className: 'text-link underline-offset-2 hover:underline',
      children: t('public.terms'),
    },
  })
  return (
    <label className="flex cursor-pointer items-start gap-3 px-1 text-sm">
      <Checkbox
        className="mt-0.5"
        checked={checked}
        onCheckedChange={(on) => onChange(on === true)}
      />
      <span>
        {t('public.rights')} {link}
      </span>
    </label>
  )
}
