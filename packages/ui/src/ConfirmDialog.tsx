import { memo, useRef, useState, type ComponentProps, type ReactNode } from 'react'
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
import { TextField } from './TextField'
import { handOnFocus, screenTitle } from './hand-on-focus'
import { useClearsToast } from './use-clears-toast'

const WhileOpen = memo(
  ({ children }: { open: boolean; children: ReactNode }) => children,
  (_, next) => !next.open,
)

export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  body,
  action,
  onConfirm,
  destructive = true,
  cancel,
  onCancel,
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
  onCancel?: () => void
  typed?: string
  finalFocus?: ComponentProps<typeof AlertDialogContent>['finalFocus']
  busy?: boolean
}) {
  const { t } = useTranslation('common')
  const [written, setWritten] = useState('')
  const field = useRef<HTMLElement>(null)
  const stay = useRef<HTMLButtonElement>(null)
  const ready = typed === undefined || written.trim() === typed
  useClearsToast(open)
  return (
    <AlertDialog
      open={open}
      onOpenChange={(next) => {
        if (!next) setWritten('')
        onOpenChange(next)
      }}
      onOpenChangeComplete={(next) => {
        if (!next) handOnFocus(screenTitle)
      }}
    >
      <AlertDialogContent initialFocus={typed === undefined ? stay : field} finalFocus={finalFocus}>
        <AlertDialogHeader>
          <AlertDialogTitle>
            <WhileOpen open={open}>{title}</WhileOpen>
          </AlertDialogTitle>
          <AlertDialogDescription render={<div />}>
            <WhileOpen open={open}>{body}</WhileOpen>
          </AlertDialogDescription>
        </AlertDialogHeader>
        {typed === undefined ? null : (
          <TextField
            ref={(node) => {
              field.current = node
            }}
            label={t('confirm.type', { expect: typed })}
            value={written}
            autoComplete="off"
            onChange={setWritten}
          />
        )}
        <AlertDialogFooter>
          <AlertDialogCancel ref={stay} onClick={onCancel}>
            {cancel ?? t('confirm.cancel')}
          </AlertDialogCancel>
          <AlertDialogAction
            variant={destructive ? 'destructive' : 'default'}
            disabled={!ready || busy === true}
            onClick={() => {
              setWritten('')
              onConfirm()
              if (busy === undefined) onOpenChange(false)
            }}
          >
            <WhileOpen open={open}>{action}</WhileOpen>
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
