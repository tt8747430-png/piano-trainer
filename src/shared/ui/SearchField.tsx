import { Search, X } from 'lucide-react'
import { useRef, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/shared/lib'
import { useShortcuts } from '@/shared/lib/shortcuts'
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from './primitives/input-group'

const SURFACES = {
  page: 'h-11 bg-muted dark:bg-muted',
  sheet: 'h-10 bg-card dark:bg-card',
  sidebar: 'h-10 rounded-thumb bg-muted dark:bg-muted [&_input]:text-subhead [&_svg]:size-4.5',
} as const

export function SearchField({
  value,
  onChange,
  label,
  screen,
  hint,
  end,
  autoFocus = false,
  onEnter,
  surface = 'page',
}: {
  value: string
  onChange: (value: string) => void
  label: string
  screen?: string | undefined
  hint?: string
  end?: ReactNode
  autoFocus?: boolean
  onEnter?: () => void
  surface?: keyof typeof SURFACES
}) {
  const { t } = useTranslation('common')
  const input = useRef<HTMLInputElement>(null)
  const [text, setText] = useState(value)
  const [synced, setSynced] = useState<{ value: string; pending: readonly string[] }>({
    value,
    pending: [],
  })
  if (synced.value !== value) {
    const seen = synced.pending.indexOf(value)
    setSynced({ value, pending: seen >= 0 ? synced.pending.slice(seen + 1) : [] })
    if (seen < 0) setText(value)
  }
  const type = (next: string) => {
    setSynced((current) => ({ ...current, pending: [...current.pending, next] }))
    setText(next)
    onChange(next)
  }
  useShortcuts(screen ?? '', [{ label, combo: { key: '/' }, run: () => input.current?.focus() }], {
    enabled: screen !== undefined,
  })
  return (
    <InputGroup className={cn('rounded-control border-transparent', SURFACES[surface])}>
      <InputGroupAddon>
        <Search aria-hidden className="size-5" />
      </InputGroupAddon>
      <InputGroupInput
        ref={input}
        type="search"
        aria-label={label}
        placeholder={hint ?? label}
        autoFocus={autoFocus}
        value={text}
        onChange={(event) => type(event.target.value)}
        enterKeyHint={onEnter ? 'go' : 'search'}
        onKeyDown={(event) => {
          if (event.key === 'Enter' && !event.nativeEvent.isComposing) onEnter?.()
        }}
        className="min-w-0 text-base text-ellipsis [&::-webkit-search-cancel-button]:appearance-none"
      />
      {text ? (
        <InputGroupAddon align="inline-end">
          <InputGroupButton
            size="icon"
            className="rounded-pill"
            aria-label={t('clearSearch')}
            onClick={() => {
              type('')
              input.current?.focus()
            }}
          >
            <X aria-hidden />
          </InputGroupButton>
        </InputGroupAddon>
      ) : null}
      {end ? (
        <InputGroupAddon
          align="inline-end"
          className="h-full self-stretch py-0 pr-0 has-[>button]:mr-0"
        >
          {end}
        </InputGroupAddon>
      ) : null}
    </InputGroup>
  )
}
