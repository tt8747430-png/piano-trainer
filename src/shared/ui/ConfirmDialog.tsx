import { useId, useState, type ComponentProps, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from './primitives/alert-dialog'
import { Input } from './primitives/input'
import { useClearsToast } from './use-clears-toast'

export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  body,
  action,
  onConfirm,
  destructive = true,
  cancel,
  typed,
  finalFocus,
  busy,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  body: ReactNode
  action: string
  onConfirm: () => void
  destructive?: boolean
  cancel?: string
  typed?: string
  finalFocus?: ComponentProps<typeof AlertDialogContent>['finalFocus']
  busy?: boolean
}) {
  const { t } = useTranslation('common')
  const [written, setWritten] = useState('')
  const field = useId()
  const ready = typed === undefined || written.trim() === typed
  useClearsToast(open)
  return (
    <AlertDialog
      open={open}
      onOpenChange={(next) => {
        if (!next) setWritten('')
        onOpenChange(next)
      }}
    >
      <AlertDialogContent finalFocus={finalFocus}>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription render={<div />}>{body}</AlertDialogDescription>
        </AlertDialogHeader>
        {typed === undefined ? null : (
          <div className="flex flex-col gap-2">
            <label htmlFor={field} className="text-sm text-muted-foreground">
              {t('confirm.type', { expect: typed })}
            </label>
            <Input
              id={field}
              value={written}
              autoComplete="off"
              onChange={(event) => setWritten(event.target.value)}
            />
          </div>
        )}
        <AlertDialogFooter>
          <AlertDialogCancel>{cancel ?? t('confirm.cancel')}</AlertDialogCancel>
          <AlertDialogAction
            variant={destructive ? 'destructive' : 'default'}
            disabled={!ready || busy === true}
            onClick={() => {
              setWritten('')
              onConfirm()
              if (busy === undefined) onOpenChange(false)
            }}
          >
            {action}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
