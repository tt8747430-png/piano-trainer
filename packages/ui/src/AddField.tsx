import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from './primitives/button'
import { Input } from './primitives/input'

export function AddField({ label, onAdd }: { label: string; onAdd: (name: string) => void }) {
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
      <Input
        aria-label={label}
        placeholder={label}
        value={name}
        maxLength={40}
        autoCapitalize="words"
        enterKeyHint="done"
        onChange={(event) => setName(event.target.value)}
        className="h-12 min-w-0 flex-1 rounded-card bg-card px-4 text-base"
      />
      <Button
        type="submit"
        variant="secondary"
        disabled={!typed}
        className="h-12 rounded-control px-5 font-bold"
      >
        {t('add')}
      </Button>
    </form>
  )
}
