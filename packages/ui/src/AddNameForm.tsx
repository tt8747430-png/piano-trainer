import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from './Button'
import { TextField } from './TextField'

export function AddNameForm({ label, onAdd }: { label: string; onAdd: (name: string) => void }) {
  const { t } = useTranslation('common')
  const [name, setName] = useState('')
  const typed = name.trim()
  return (
    <form
      className="mt-2 flex gap-2"
      onSubmit={(event) => {
        event.preventDefault()
        if (!typed) return
        onAdd(typed)
        setName('')
      }}
    >
      <TextField
        label={label}
        labelHidden
        placeholder={label}
        value={name}
        maxLength={40}
        autoCapitalize="words"
        enterKeyHint="done"
        onChange={setName}
        className="flex-1"
      />
      <Button type="submit" tone="outline" size="large" disabled={!typed}>
        {t('add')}
      </Button>
    </form>
  )
}
