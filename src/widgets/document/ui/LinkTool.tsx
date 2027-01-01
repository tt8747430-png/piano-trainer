import type { Editor } from '@tiptap/core'
import { useEditorState } from '@tiptap/react'
import { Link2 } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { isSafeHref } from '@/shared/lib/inline-markup'
import { Button, Field } from '@piano/ui'
import { Popover, PopoverContent, PopoverTrigger } from '@piano/ui/primitives/popover'

const SITE = /^[^\s/:@]+\.[^\s/:.@]{2,}([/?#]\S*)?$/

const hrefOf = (typed: string): string => (SITE.test(typed) ? `https://${typed}` : typed)

export function LinkTool({ editor, reason }: { editor: Editor; reason: string | undefined }) {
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
    const to = hrefOf(typed.trim())
    if (!isSafeHref(to)) return setWrong(true)
    editor.chain().focus().extendMarkRange('link').setLink({ href: to }).run()
    setOpen(false)
  }
  const why = reason ?? (empty && href === '' ? t('edit.doc.linkWords') : undefined)
  const tool = {
    label: t('edit.doc.link'),
    pressed: href !== '',
    ...(why ? { reason: why } : {}),
  }
  return (
    <Popover open={open} onOpenChange={change}>
      <PopoverTrigger render={<Button tone="ghost" icon={Link2} {...tool} />} />
      <PopoverContent aria-label={t('edit.doc.link')} className="w-80 max-w-[calc(100vw-2rem)] p-3">
        <form onSubmit={submit} className="flex flex-col gap-2">
          <Field
            autoFocus
            labelHidden
            label={t('edit.doc.linkTo')}
            placeholder={t('edit.doc.linkExample')}
            value={typed}
            spellCheck={false}
            autoCapitalize="off"
            autoCorrect="off"
            error={wrong ? t('edit.doc.linkHow') : undefined}
            note={wrong ? undefined : t('edit.doc.linkHow')}
            onChange={(next) => {
              setTyped(next)
              setWrong(false)
            }}
          />
          <div className="flex justify-end gap-2">
            {href === '' ? null : (
              <Button
                type="button"
                tone="quiet"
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
