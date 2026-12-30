import { Eye, EyeOff } from 'lucide-react'
import {
  useId,
  useState,
  type ComponentProps,
  type FocusEvent,
  type KeyboardEvent,
  type ReactNode,
  useRef,
  useLayoutEffect,
} from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from './lib/cn'
import { StatusMessage } from './StatusMessage'
import { InfoTip } from './InfoTip'
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from './primitives/input-group'
import { Textarea } from './primitives/textarea'
import { useCompactRows, useRowSurface } from './row-surface'

interface LabelledControlProps {
  label: string
  info?: ReactNode
  note?: string | undefined
  setting?: string | undefined
  className?: string
  children: ReactNode
}

function LabelledControl({
  label,
  labelHidden = false,
  id,
  info,
  note,
  error,
  inset,
  setting,
  className,
  children,
}: LabelledControlProps & {
  labelHidden?: boolean
  id?: string
  error?: string | undefined
  inset?: boolean
}) {
  const inRows = useRowSurface() !== 'page'
  const compact = useCompactRows()
  const look = cn(
    'text-foreground',
    inRows ? (compact ? 'text-sm' : 'text-base') : 'text-sm font-medium',
  )
  return (
    <div
      data-slot="field"
      data-setting={setting}
      className={cn(
        'flex min-w-0 flex-col gap-2',
        (inset ?? inRows) && (compact ? 'px-3 py-2' : 'py-3 ps-4 pe-3'),
        className,
      )}
    >
      {labelHidden ? null : (
        <span className="flex min-w-0 items-center gap-2">
          {id === undefined ? (
            <span aria-hidden className={look}>
              {label}
            </span>
          ) : (
            <label htmlFor={id} className={look}>
              {label}
            </label>
          )}
          {info ? <InfoTip name={label}>{info}</InfoTip> : null}
        </span>
      )}
      {children}
      {note ? (
        <p id={id && `${id}-note`} className="text-sm whitespace-pre-line text-muted-foreground">
          {note}
        </p>
      ) : null}
      {error === undefined ? null : (
        <StatusMessage look="line" {...(id ? { id: `${id}-error` } : {})} title={error} />
      )}
    </div>
  )
}

type TextElement = HTMLInputElement | HTMLTextAreaElement

const HOLDS = {
  text: { box: 'h-11', input: 'text-base md:text-base', attributes: {} },
  name: {
    box: 'h-11',
    input: 'text-base md:text-base',
    attributes: { autoComplete: 'off', autoCapitalize: 'words', enterKeyHint: 'done' },
  },
  chart: {
    box: 'h-11',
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
    box: 'h-11',
    input: 'font-mono text-base md:text-base',
    attributes: {
      autoComplete: 'off',
      autoCapitalize: 'off',
      autoCorrect: 'off',
      spellCheck: false,
    },
  },
  symbols: {
    box: 'h-11',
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

const BARE = {
  title: 'subject-title',
  heading: 'text-lg font-semibold',
  text: 'text-base/normal text-muted-foreground pointer-coarse:-my-2.5 pointer-coarse:py-2.5',
} as const

const EMAIL = {
  autoComplete: 'email',
  autoCapitalize: 'off',
  inputMode: 'email',
  spellCheck: false,
} as const

type TextBoxProps = {
  label: string
  value: string
  onChange: (value: string) => void
  ref?: (node: TextElement | null) => void
  onFocus?: (event: FocusEvent<TextElement>) => void
  onBlur?: (event: FocusEvent<TextElement>) => void
  onKeyDown?: (event: KeyboardEvent<TextElement>) => void
  className?: string
  children?: never
} & (
  | {
      bare: keyof typeof BARE
      labelHidden?: undefined
      info?: undefined
      note?: undefined
      error?: undefined
      problem?: undefined
      required?: undefined
      rows?: undefined
      holds?: undefined
      type?: undefined
    }
  | ({
      bare?: undefined
      labelHidden?: boolean
      info?: ReactNode
      note?: string | undefined
      error?: string | undefined
      problem?: string | undefined
      required?: boolean
    } & (
      | { rows?: number | undefined; holds?: 'text' | 'chart'; type?: undefined }
      | {
          rows?: undefined
          holds?: Exclude<keyof typeof HOLDS, 'chart'>
          type?: 'text' | 'email' | 'password' | 'url'
        }
    ))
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
  >

function TextBox({
  label,
  labelHidden = false,
  value,
  onChange,
  holds = 'text',
  type = 'text',
  rows,
  bare,
  info,
  note,
  error: wrong,
  problem,
  required = false,
  ref,
  className,
  ...given
}: TextBoxProps) {
  const { t } = useTranslation('common')
  const own = useId()
  const id = given.id ?? own
  const [shown, setShown] = useState(false)
  const [left, setLeft] = useState(false)
  const [typing, setTyping] = useState(false)
  const empty = required && value.trim() === ''
  const settled = typing ? undefined : problem
  const error = wrong ?? settled ?? (empty && left ? t('field.empty') : undefined)
  const area = useRef<HTMLTextAreaElement | null>(null)
  useLayoutEffect(() => {
    const opened = area.current
    opened?.setSelectionRange(opened.value.length, opened.value.length)
  }, [])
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
    'aria-required': required || undefined,
    'aria-invalid': error === undefined ? undefined : true,
    onFocus: (event: FocusEvent<TextElement>) => {
      setTyping(problem === undefined)
      given.onFocus?.(event)
    },
    onKeyDown: (event: KeyboardEvent<TextElement>) => {
      if (event.key === 'Enter') {
        setTyping(false)
        setLeft(true)
      }
      given.onKeyDown?.(event)
    },
    onBlur: (event: FocusEvent<TextElement>) => {
      setLeft(true)
      setTyping(false)
      given.onBlur?.(event)
    },
    'aria-describedby': said,
  }
  if (bare)
    return (
      <textarea
        enterKeyHint="done"
        {...shared}
        aria-label={label}
        autoComplete="off"
        data-1p-ignore
        rows={1}
        onChange={(event) => {
          const { currentTarget: field } = event
          const { value: typed, selectionEnd: caret } = field
          const line = typed.replace(/\r?\n|\r/g, ' ')
          if (line !== typed) {
            field.value = line
            field.setSelectionRange(caret, caret)
          }
          onChange(line)
        }}
        onKeyDown={(event) => {
          given.onKeyDown?.(event)
          if (event.key !== 'Enter' || event.defaultPrevented || event.nativeEvent.isComposing)
            return
          event.preventDefault()
          event.currentTarget.blur()
        }}
        className={cn(
          '-mx-2 -my-1 w-[calc(100%+--spacing(4))] resize-none rounded-control bg-transparent px-2 py-1 caret-primary field-sizing-content pointer-coarse:min-h-11 placeholder:text-muted-foreground not-focus:reacts',
          BARE[bare],
          className,
        )}
      />
    )
  return (
    <LabelledControl
      label={label}
      labelHidden={labelHidden}
      id={id}
      info={info}
      note={note}
      error={error}
      inset={false}
      {...(className ? { className } : {})}
    >
      {rows ? (
        <Textarea
          autoCapitalize="sentences"
          {...look.attributes}
          {...shared}
          ref={(node) => {
            area.current = node
            ref?.(node)
          }}
          rows={rows}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={(event) => {
            given.onKeyDown?.(event)
            if (event.key !== 'Enter' || !(event.metaKey || event.ctrlKey)) return
            if (event.defaultPrevented || event.nativeEvent.isComposing) return
            event.preventDefault()
            event.currentTarget.form?.requestSubmit()
          }}
          style={{ minHeight: `calc(${rows}lh + 1.375rem)` }}
          className={cn('resize-y px-3 py-2.5', look.input)}
        />
      ) : (
        <InputGroup className={look.box}>
          <InputGroupInput
            {...look.attributes}
            {...(type === 'email' ? EMAIL : {})}
            {...shared}
            type={password && shown ? 'text' : type}
            onChange={(event) => onChange(event.target.value)}
            className={cn('px-3', look.input)}
          />
          {password ? (
            <InputGroupAddon align="inline-end">
              <InputGroupButton
                size="icon"
                aria-label={shown ? t('password.hide') : t('password.show')}
                onClick={() => setShown(!shown)}
              >
                {shown ? <EyeOff aria-hidden /> : <Eye aria-hidden />}
              </InputGroupButton>
            </InputGroupAddon>
          ) : null}
        </InputGroup>
      )}
    </LabelledControl>
  )
}

export function Field(props: TextBoxProps | LabelledControlProps) {
  return 'value' in props ? <TextBox {...props} /> : <LabelledControl {...props} />
}
