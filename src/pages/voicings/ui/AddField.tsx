import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/shared/ui/primitives/button'
import { Input } from '@/shared/ui/primitives/input'

export function AddField({ label, onAdd }: { label: string; onAdd: (name: string) => void }) {
  const { t } = useTranslation('practice')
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
        className="h-12 rounded-pill px-5 font-bold"
      >
        {t('voicings.add')}
      </Button>
    </form>
  )
}
