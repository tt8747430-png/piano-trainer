import { Plus, Tag, X } from 'lucide-react'
import { useRef, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { TAG_MAX, tagOf } from '@/entities/library'
import { LAPTOP, useMediaQuery } from '@piano/ui/lib'
import { Button, Listbox, Row, Field, useSheetDraft } from '@piano/ui'

export function TextEditor({
  label,
  initial,
  maxLength,
  multiline = false,
  placeholder,
  onSave,
}: {
  label: string
  initial: string
  maxLength: number
  multiline?: boolean
  placeholder?: string
  onSave: (text: string) => void
}) {
  const { t } = useTranslation('common')
  const laptop = useMediaQuery(LAPTOP)
  const [typed, setTyped] = useState<string | null>(null)
  const text = typed ?? initial
  const keep = () => {
    if (text !== initial) onSave(text)
  }
  const { close, field } = useSheetDraft(keep)
  const save = () => {
    keep()
    close()
  }
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        save()
      }}
      className="flex flex-col gap-4"
    >
      <Field
        {...(multiline ? { rows: 6 } : { holds: 'name' })}
        ref={field}
        label={label}
        value={text}
        maxLength={maxLength}
        placeholder={placeholder}
        onChange={setTyped}
      />
      {laptop ? (
        <Button type="submit" className="self-end" size="large">
          {t('editMode.done')}
        </Button>
      ) : null}
    </form>
  )
}

interface PropertyChoice<V extends string> {
  readonly value: V
  readonly label: string
  readonly mark?: ReactNode
}

export function ChoiceEditor<V extends string>({
  label,
  value,
  choices,
  onChoose,
}: {
  label: string
  value: V
  choices: readonly PropertyChoice<V>[]
  onChoose: (value: V) => void
}) {
  const { close } = useSheetDraft()
  return (
    <Listbox
      searched
      label={label}
      value={value}
      options={choices.map((choice) => ({
        value: choice.value,
        label: choice.label,
        icon: choice.mark,
      }))}
      onChange={(next) => {
        close()
        if (next !== value) onChoose(next)
      }}
    />
  )
}

export function TagsEditor({
  tags,
  suggestions,
  onChange,
}: {
  tags: readonly string[]
  suggestions: (typed: string) => readonly string[]
  onChange: (tags: readonly string[]) => void
}) {
  const { t } = useTranslation(['piece', 'common'])
  const laptop = useMediaQuery(LAPTOP)
  const [typed, setTyped] = useState('')
  const input = useRef<HTMLElement | null>(null)
  const created = tagOf(typed)
  const keep = () => {
    if (created && !tags.includes(created)) onChange([...tags, created])
  }
  const { close, field } = useSheetDraft(keep)
  const save = () => {
    keep()
    close()
  }
  const offered = suggestions(typed).slice(0, 6)
  const add = (tag: string) => {
    if (!tags.includes(tag)) onChange([...tags, tag])
    setTyped('')
    input.current?.focus()
  }
  return (
    <div className="flex flex-col gap-4">
      {tags.length > 0 ? (
        <ul aria-label={t('piece:details.tags')} className="flex flex-wrap gap-2">
          {tags.map((tag) => (
            <li
              key={tag}
              className="flex h-11 items-center gap-1 rounded-control bg-muted ps-3 text-base"
            >
              {tag}
              <Button
                tone="ghost"
                icon={X}
                label={t('piece:details.removeTag', { tag })}
                onClick={() => onChange(tags.filter((kept) => kept !== tag))}
              />
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-muted-foreground">{t('piece:details.noTags')}</p>
      )}
      <form
        onSubmit={(event) => {
          event.preventDefault()
          if (created) add(created)
        }}
      >
        <Field
          holds="name"
          ref={(node) => {
            input.current = node
            field(node)
          }}
          label={t('piece:details.addTag')}
          value={typed}
          maxLength={TAG_MAX}
          onChange={setTyped}
        />
      </form>
      {offered.length > 0 || (created && !tags.includes(created)) ? (
        <ul aria-label={t('piece:details.tagChoices')} className="flex flex-col gap-1">
          {offered.map((tag) => (
            <li key={tag}>
              <Row icon={Tag} title={tag} onClick={() => add(tag)} />
            </li>
          ))}
          {created && !tags.includes(created) && !offered.includes(created) ? (
            <li>
              <Row
                tone="link"
                icon={Plus}
                title={t('piece:details.createTag', { tag: created })}
                onClick={() => add(created)}
              />
            </li>
          ) : null}
        </ul>
      ) : null}
      {laptop ? (
        <Button className="self-end" onClick={save} size="large">
          {t('common:editMode.done')}
        </Button>
      ) : null}
    </div>
  )
}
