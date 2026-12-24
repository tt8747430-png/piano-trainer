import type { Editor } from '@tiptap/core'
import { useEditorState } from '@tiptap/react'
import { Link2 } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { isSafeHref } from '@/shared/lib/inline-markup'
import { Button } from '@/shared/ui/primitives/button'
import { Input } from '@/shared/ui/primitives/input'
import { Popover, PopoverContent, PopoverTrigger } from '@/shared/ui/primitives/popover'

export function LinkTool({ editor, disabled }: { editor: Editor; disabled: boolean }) {
  const { t } = useTranslation('learn')
  const [open, setOpen] = useState(false)
  const [typed, setTyped] = useState('')
  const [wrong, setWrong] = useState(false)
  const { href, empty } = useEditorState({
    editor,
    selector: ({ editor: each }) => {
      const at: unknown = each.getAttributes('link')['href']
      return { href: typeof at === 'string' ? at : '', empty: each.state.selection.empty }
    },
  })
  const change = (next: boolean) => {
    if (next) setTyped(href)
    setWrong(false)
    setOpen(next)
  }
  const submit = (event: FormEvent) => {
    event.preventDefault()
    const to = typed.trim()
    if (!isSafeHref(to)) return setWrong(true)
    editor.chain().focus().extendMarkRange('link').setLink({ href: to }).run()
    setOpen(false)
  }
  return (
    <Popover open={open} onOpenChange={change}>
      <PopoverTrigger
        render={
          <Button
            variant="tool"
            size="icon"
            className="shrink-0"
            aria-label={t('edit.doc.link')}
            title={t('edit.doc.link')}
            aria-pressed={href !== ''}
            disabled={disabled || (empty && href === '')}
          />
        }
      >
        <Link2 aria-hidden />
      </PopoverTrigger>
      <PopoverContent aria-label={t('edit.doc.link')} className="w-80 max-w-[calc(100vw-2rem)] p-3">
        <form onSubmit={submit} className="flex flex-col gap-2">
          <Input
            autoFocus
            aria-label={t('edit.doc.linkTo')}
            placeholder={t('edit.doc.linkExample')}
            value={typed}
            spellCheck={false}
            autoCapitalize="off"
            autoCorrect="off"
            aria-invalid={wrong || undefined}
            onChange={(event) => {
              setTyped(event.target.value)
              setWrong(false)
            }}
          />
          <p
            role={wrong ? 'alert' : undefined}
            className={wrong ? 'text-sm text-destructive' : 'text-sm text-muted-foreground'}
          >
            {t('edit.doc.linkHow')}
          </p>
          <div className="flex justify-end gap-2">
            {href === '' ? null : (
              <Button
                type="button"
                variant="quiet"
                onClick={() => {
                  editor.chain().focus().extendMarkRange('link').unsetLink().run()
                  setOpen(false)
                }}
              >
                {t('edit.doc.unlink')}
              </Button>
            )}
            <Button type="submit">{t('edit.doc.linkDone')}</Button>
          </div>
        </form>
      </PopoverContent>
    </Popover>
  )
}
