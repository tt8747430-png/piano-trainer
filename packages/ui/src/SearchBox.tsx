import { Search, X } from 'lucide-react'
import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { FilterChips } from './FilterChips'
import { QUICK_SEARCH, useShortcuts } from './lib/shortcuts'
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from './primitives/input-group'
import type { SearchFilter } from './search-filter'

export function SearchBox({
  value,
  onChange,
  label,
  screen,
  filter,
  autoFocus = false,
  onEnter,
}: {
  value: string
  onChange: (value: string) => void
  label: string
  screen?: string | undefined
  filter?: SearchFilter | undefined
  autoFocus?: boolean
  onEnter?: () => void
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
  useShortcuts(screen ?? '', [{ label, combo: QUICK_SEARCH, run: () => input.current?.focus() }], {
    enabled: screen !== undefined,
  })
  return (
    <div className="print:hidden flex w-full min-w-0 items-center gap-2 narrow-phone:flex-wrap large-text:flex-wrap">
      <InputGroup className="h-11 flex-1 narrow-phone:basis-full large-text:basis-full rounded-control border-transparent bg-muted dark:bg-muted">
        <InputGroupAddon>
          <Search aria-hidden className="size-5" />
        </InputGroupAddon>
        <InputGroupInput
          ref={input}
          type="search"
          aria-label={label}
          placeholder={label}
          autoFocus={autoFocus}
          value={text}
          onChange={(event) => type(event.target.value)}
          enterKeyHint={onEnter ? 'go' : 'search'}
          onKeyDown={(event) => {
            if (!onEnter || event.key !== 'Enter' || event.nativeEvent.isComposing) return
            event.preventDefault()
            onEnter()
          }}
          className="min-w-0 text-base text-ellipsis [&::-webkit-search-cancel-button]:appearance-none"
        />
        {text ? (
          <InputGroupAddon align="inline-end">
            <InputGroupButton
              size="icon"
              className="rounded-control"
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
      </InputGroup>
      {filter ? <FilterChips filters={[filter]} /> : null}
    </div>
  )
}
