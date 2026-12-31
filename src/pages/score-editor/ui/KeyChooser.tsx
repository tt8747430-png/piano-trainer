import { RotateCcw } from 'lucide-react'
import { useRef, useState, type KeyboardEvent } from 'react'
import { useTranslation } from 'react-i18next'
import type { CommandId } from '@/features/edit-score'
import { ShortcutKeys } from '@/features/shortcuts-help'
import { Button, Group, Row, SearchBox, StatusMessage } from '@piano/ui'
import { matchesQuery } from '@piano/ui/lib'
import { Input } from '@piano/ui/primitives/input'
import { useKeyChoices, type KeyChoice, type SaidAnswer } from '../model/use-key-choices'

export function KeyChooser() {
  const { t } = useTranslation('editor')
  const { choices, anyOwn, press, remove, reset, resetAll } = useKeyChoices()
  const [query, setQuery] = useState('')
  const [chosen, setChosen] = useState<CommandId | null>(null)
  const found = choices.filter(({ label, caps }) => matchesQuery([label, caps.join('')], query))
  return (
    <>
      <div className="flex items-center gap-2">
        <SearchBox value={query} onChange={setQuery} label={t('chooseKeys.search')} autoFocus />
        <Button
          tone="ghost"
          icon={RotateCcw}
          reason={anyOwn ? undefined : t('chooseKeys.allUsual')}
          onClick={resetAll}
        >
          {t('chooseKeys.resetAll')}
        </Button>
      </div>
      {found.length > 0 ? (
        <Group list label={t('chooseKeys.commands')}>
          {found.map((choice) => (
            <CommandKeys
              key={choice.id}
              choice={choice}
              open={choice.id === chosen}
              onOpen={(open) => setChosen(open ? choice.id : null)}
              onPress={(event) => press(choice.id, event)}
              onRemove={() => remove(choice.id)}
              onReset={() => reset(choice.id)}
            />
          ))}
        </Group>
      ) : (
        <StatusMessage kind="no-match" title={t('chooseKeys.noMatch', { query })} />
      )}
    </>
  )
}

const focusField = (field: HTMLInputElement | null) => field?.focus()

function CommandKeys({
  choice: { label, caps, own },
  open,
  onOpen,
  onPress,
  onRemove,
  onReset,
}: {
  choice: KeyChoice
  open: boolean
  onOpen: (open: boolean) => void
  onPress: (event: globalThis.KeyboardEvent) => SaidAnswer | null
  onRemove: () => void
  onReset: () => SaidAnswer
}) {
  const { t } = useTranslation(['editor', 'common'])
  const row = useRef<HTMLButtonElement>(null)
  const [answer, setAnswer] = useState<SaidAnswer | null>(null)
  const close = () => {
    setAnswer(null)
    onOpen(false)
    row.current?.focus()
  }
  const take = (next: SaidAnswer | null) => {
    if (next?.kind === 'set') close()
    else if (next) setAnswer(next)
  }
  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    const plain = !event.metaKey && !event.ctrlKey && !event.altKey
    if (event.key === 'Tab' && plain) return
    event.preventDefault()
    event.stopPropagation()
    if (event.key === 'Escape' && plain && !event.shiftKey) close()
    else if (!event.repeat) take(onPress(event.nativeEvent))
  }
  return (
    <li>
      <Row
        ref={row}
        title={label}
        aria-expanded={open}
        trailing={
          caps.length > 0 ? (
            <ShortcutKeys keys={caps} />
          ) : (
            <span className="text-sm text-muted-foreground">{t('chooseKeys.none')}</span>
          )
        }
        onClick={() => {
          setAnswer(null)
          onOpen(!open)
        }}
      />
      {open ? (
        <div className="flex flex-col gap-3 px-4 pt-3 pb-4">
          {answer?.kind === 'held' ? (
            <>
              <p role="status" className="text-sm text-pretty">
                {answer.says}
              </p>
              <div className="flex flex-wrap gap-2">
                <Button
                  tone="primary"
                  autoFocus
                  onClick={() => {
                    answer.move()
                    close()
                  }}
                >
                  {t('chooseKeys.move')}
                </Button>
                <Button tone="ghost" onClick={() => setAnswer(null)}>
                  {t('common:confirm.cancel')}
                </Button>
              </div>
            </>
          ) : (
            <>
              <Input
                ref={focusField}
                readOnly
                value=""
                aria-label={t('chooseKeys.pressFor', { command: label })}
                placeholder={t('chooseKeys.press')}
                onKeyDown={onKeyDown}
              />
              <StatusMessage look="line" title={answer?.kind === 'refused' ? answer.says : null} />
              <div className="flex flex-wrap gap-2">
                <Button
                  tone="ghost"
                  reason={caps.length > 0 ? undefined : t('chooseKeys.hasNone')}
                  onClick={() => {
                    onRemove()
                    close()
                  }}
                >
                  {t('chooseKeys.remove')}
                </Button>
                <Button
                  tone="ghost"
                  reason={own ? undefined : t('chooseKeys.isUsual')}
                  onClick={() => take(onReset())}
                >
                  {t('chooseKeys.reset')}
                </Button>
              </div>
            </>
          )}
        </div>
      ) : null}
    </li>
  )
}
