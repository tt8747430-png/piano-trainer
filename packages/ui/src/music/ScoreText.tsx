import { useRef, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react'
import { cn } from '../lib/cn'
import { usePageHeading } from '../use-page-heading'
import { HiddenTitle } from './HiddenTitle'
import { usePageText } from './page-text'

const onOneLine = (text: string) => text.replace(/\s+/g, ' ').trim()

function TypedInPlace({
  value,
  label,
  onCommit,
  max,
  required,
  placeholder,
}: {
  value: string
  label: string
  onCommit: (text: string) => void
  max?: number | undefined
  required: boolean
  placeholder?: string | undefined
}) {
  const field = useRef<HTMLSpanElement>(null)
  const restore = () => {
    if (field.current) field.current.textContent = value
  }
  const commit = () => {
    const typed = onOneLine(field.current?.textContent ?? '')
    const text = max === undefined ? typed : typed.slice(0, max)
    if (typed === onOneLine(value) || (required && text === '')) restore()
    else onCommit(text)
  }
  const onKeyDown = (event: KeyboardEvent<HTMLSpanElement>) => {
    if (event.key === 'Enter') {
      event.preventDefault()
      event.currentTarget.blur()
    } else if (event.key === 'Escape') {
      event.preventDefault()
      event.stopPropagation()
      restore()
      event.currentTarget.blur()
    }
  }
  return (
    <span
      ref={field}
      role="textbox"
      aria-label={label}
      aria-required={required || undefined}
      data-placeholder={placeholder}
      contentEditable="plaintext-only"
      suppressContentEditableWarning
      spellCheck={false}
      onBlur={commit}
      onKeyDown={onKeyDown}
      className={cn(
        'cursor-text rounded-inner outline-none reacts focus:bg-transparent focus:ring-2 focus:ring-primary',
        placeholder !== undefined &&
          'inline-block min-w-11 empty:before:text-muted-foreground/60 empty:before:content-[attr(data-placeholder)]',
      )}
    >
      {value}
    </span>
  )
}

const TITLE = 'text-center font-(family-name:--title-font) font-normal text-balance'
const CREDIT = 'font-(family-name:--credits-font) text-balance'

const LOOKS = {
  title: {
    page: `${TITLE} text-[calc(1.875rem*var(--title-scale))]/[1.1]`,
    phone: `${TITLE} text-[calc(1.5rem*var(--title-scale))]/[1.1]`,
    lines: `${TITLE} text-[calc(1.5rem*var(--title-scale))]/[1.1] sm:text-[calc(2.25rem*var(--title-scale))]/[1.1] landscape-phone:text-[calc(1.25rem*var(--title-scale))]/[1.4]`,
  },
  subtitle: `${CREDIT} text-center text-lg leading-6`,
  credit: {
    page: `${CREDIT} text-[calc(0.8125rem*var(--credits-scale))]/[1.385]`,
    phone: `${CREDIT} text-[calc(0.75rem*var(--credits-scale))]/[1.33]`,
    lines: 'inline-block max-w-full font-sans text-sm/[normal] text-balance text-muted-foreground',
  },
  closing: 'font-(family-name:--credits-font) text-base/[22px] whitespace-pre-line text-pretty',
} as const

type ScoreTextSize = keyof typeof LOOKS.title

function PieceTitle({ title, children, ...drawn }: { title: string; children: ReactNode } & Drawn) {
  const heading = usePageHeading<HTMLHeadingElement>(title)
  return (
    <h1 {...heading} {...drawn}>
      {children}
    </h1>
  )
}

interface Drawn {
  readonly className: string
  readonly style: CSSProperties
}

export function ScoreText({
  look,
  size = 'page',
  text,
  before,
  after,
  movement = false,
  quiet = false,
  label = `${before ?? ''}${text}${after ?? ''}`,
  placeholder,
  max,
  required = false,
  onCommit,
}: {
  look: keyof typeof LOOKS
  size?: ScoreTextSize
  text: string
  before?: string
  after?: string
  movement?: boolean
  quiet?: boolean
  label?: string
  placeholder?: string
  max?: number
  required?: boolean
  onCommit?: ((text: string) => void) | undefined
}) {
  const style = usePageText()
  const looks = LOOKS[look]
  const className = cn(
    'wrap-break-word outline-none',
    typeof looks === 'string' ? looks : looks[size],
    quiet && 'text-muted-foreground italic',
  )
  const written = (
    <>
      {before}
      {onCommit ? (
        <TypedInPlace
          value={text}
          label={label}
          placeholder={placeholder}
          max={max}
          required={required}
          onCommit={onCommit}
        />
      ) : (
        text
      )}
      {after}
    </>
  )
  if (look !== 'title')
    return (
      <p className={className} style={style}>
        {written}
      </p>
    )
  if (movement)
    return (
      <h2 className={className} style={style}>
        {written}
      </h2>
    )
  if (onCommit)
    return (
      <>
        <HiddenTitle title={text} />
        <p className={className} style={style}>
          {written}
        </p>
      </>
    )
  return (
    <PieceTitle title={text} className={className} style={style}>
      {written}
    </PieceTitle>
  )
}
