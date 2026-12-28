import { Eye, EyeOff } from 'lucide-react'
import {
  useId,
  useState,
  type ComponentProps,
  type FocusEvent,
  type KeyboardEvent,
  type ReactNode,
} from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from './lib/cn'
import { FieldLabel } from './FieldLabel'
import { FieldError } from './FieldError'
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from './primitives/input-group'
import { Textarea } from './primitives/textarea'

type TextBox = HTMLInputElement | HTMLTextAreaElement

const HOLDS = {
  text: { box: 'h-12', input: 'text-base md:text-base', attributes: {} },
  name: {
    box: 'h-13',
    input: 'text-lg md:text-lg',
    attributes: { autoComplete: 'off', autoCapitalize: 'words', enterKeyHint: 'done' },
  },
  chart: {
    box: 'h-12',
    input: 'font-mono text-sm/[1.45] md:text-sm/[1.45]',
    attributes: {
      autoComplete: 'off',
      autoCapitalize: 'off',
      autoCorrect: 'off',
      spellCheck: false,
      wrap: 'off',
    },
  },
  code: {
    box: 'h-12',
    input: 'font-mono text-base md:text-base',
    attributes: {
      autoComplete: 'off',
      autoCapitalize: 'off',
      autoCorrect: 'off',
      spellCheck: false,
    },
  },
  symbols: {
    box: 'h-12',
    input: 'text-xl font-semibold md:text-xl',
    attributes: {
      autoComplete: 'off',
      autoCapitalize: 'off',
      autoCorrect: 'off',
      spellCheck: false,
      enterKeyHint: 'done',
    },
  },
} as const

const EMAIL = {
  autoComplete: 'email',
  autoCapitalize: 'off',
  inputMode: 'email',
  spellCheck: false,
} as const

export function TextField({
  label,
  labelHidden = false,
  value,
  onChange,
  holds = 'text',
  type = 'text',
  rows,
  info,
  note,
  error,
  ref,
  className,
  'aria-invalid': invalid,
  ...given
}: {
  label: string
  labelHidden?: boolean
  value: string
  onChange: (value: string) => void
  info?: ReactNode
  note?: string | undefined
  error?: string | undefined
  ref?: (node: TextBox | null) => void
  onFocus?: (event: FocusEvent<TextBox>) => void
  onBlur?: (event: FocusEvent<TextBox>) => void
  onKeyDown?: (event: KeyboardEvent<TextBox>) => void
  className?: string
} & (
  | { rows: number; holds?: 'text' | 'chart'; type?: undefined }
  | {
      rows?: undefined
      holds?: Exclude<keyof typeof HOLDS, 'chart'>
      type?: 'text' | 'email' | 'password' | 'url'
    }
) &
  Pick<
    ComponentProps<'input'>,
    | 'id'
    | 'name'
    | 'placeholder'
    | 'maxLength'
    | 'autoFocus'
    | 'autoComplete'
    | 'enterKeyHint'
    | 'inputMode'
    | 'lang'
    | 'readOnly'
    | 'autoCapitalize'
    | 'autoCorrect'
    | 'spellCheck'
    | 'disabled'
    | 'aria-invalid'
  >) {
  const { t } = useTranslation('common')
  const own = useId()
  const id = given.id ?? own
  const [shown, setShown] = useState(false)
  const password = type === 'password'
  const look = HOLDS[holds]
  const said =
    [error === undefined ? undefined : `${id}-error`, note ? `${id}-note` : undefined]
      .filter(Boolean)
      .join(' ') || undefined
  const shared = {
    ...given,
    id,
    value,
    ref,
    ...(labelHidden ? { 'aria-label': label } : {}),
    'aria-invalid': error === undefined ? invalid : true,
    'aria-describedby': said,
  }
  return (
    <div data-slot="text-field" className={cn('flex min-w-0 flex-col gap-2', className)}>
      {labelHidden ? null : (
        <FieldLabel htmlFor={id} info={info}>
          {label}
        </FieldLabel>
      )}
      {rows ? (
        <Textarea
          autoCapitalize="sentences"
          {...look.attributes}
          {...shared}
          rows={rows}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={(event) => {
            given.onKeyDown?.(event)
            if (event.key !== 'Enter' || !(event.metaKey || event.ctrlKey)) return
            if (event.defaultPrevented || event.nativeEvent.isComposing) return
            event.preventDefault()
            event.currentTarget.form?.requestSubmit()
          }}
          style={{ minHeight: `calc(${rows}lh + 1.625rem)` }}
          className={cn('resize-y px-4 py-3', look.input)}
        />
      ) : (
        <InputGroup className={look.box}>
          <InputGroupInput
            {...look.attributes}
            {...(type === 'email' ? EMAIL : {})}
            {...shared}
            type={password && shown ? 'text' : type}
            onChange={(event) => onChange(event.target.value)}
            className={cn('px-4', look.input)}
          />
          {password ? (
            <InputGroupAddon align="inline-end">
              <InputGroupButton
                size="icon"
                aria-label={shown ? t('password.hide') : t('password.show')}
                aria-pressed={shown}
                onClick={() => setShown(!shown)}
              >
                {shown ? <EyeOff aria-hidden /> : <Eye aria-hidden />}
              </InputGroupButton>
            </InputGroupAddon>
          ) : null}
        </InputGroup>
      )}
      {note ? (
        <p id={`${id}-note`} className="text-sm text-muted-foreground">
          {note}
        </p>
      ) : null}
      {error === undefined ? null : <FieldError id={`${id}-error`}>{error}</FieldError>}
    </div>
  )
}
