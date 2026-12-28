import { Plus, Tag, X } from 'lucide-react'
import { useRef, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { TAG_MAX, tagOf } from '@/entities/library'
import { Button, Picker, Row, TextField, useSheetDraft } from '@piano/ui'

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
  const [text, setText] = useState(initial)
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
      <TextField
        {...(multiline ? { rows: 6 } : { holds: 'name' })}
        ref={field}
        label={label}
        value={text}
        maxLength={maxLength}
        placeholder={placeholder}
        onChange={setText}
      />
      <Button type="submit" className="self-end" size="large">
        {t('editMode.done')}
      </Button>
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
    <Picker
      look="list"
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
  const { close, field } = useSheetDraft()
  const [typed, setTyped] = useState('')
  const input = useRef<HTMLElement | null>(null)
  const created = tagOf(typed)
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
              className="flex h-11 items-center gap-0.5 rounded-control bg-muted ps-3.5 text-base"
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
        <TextField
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
                icon={Plus}
                title={t('piece:details.createTag', { tag: created })}
                onClick={() => add(created)}
              />
            </li>
          ) : null}
        </ul>
      ) : null}
      <Button className="self-end" onClick={close} size="large">
        {t('common:editMode.done')}
      </Button>
    </div>
  )
}
