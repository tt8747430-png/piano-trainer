import { useTranslation } from 'react-i18next'
import { Field } from '@piano/ui'
import { isLongEnough } from '@/shared/lib/account'

export function NewPasswordField({
  value,
  onChange,
  checked,
}: {
  value: string
  onChange: (password: string) => void
  checked: boolean
}) {
  const { t } = useTranslation('account')
  return (
    <Field
      label={t('password')}
      info={t('signUp.passwordInfo')}
      type="password"
      autoComplete="new-password"
      value={value}
      onChange={onChange}
      error={checked && !isLongEnough(value) ? t('invalid.password') : undefined}
    />
  )
}
