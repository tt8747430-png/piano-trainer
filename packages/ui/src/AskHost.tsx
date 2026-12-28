import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { useTranslation } from 'react-i18next'
import { confirmations, names, type AskingName, type AskingToConfirm } from './ask'
import { Button } from './Button'
import { Dialog } from './Dialog'
import { Field } from './Field'
import { handOnFocus, screenTitle } from './hand-on-focus'
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from './primitives/alert-dialog'
import { StatusMessage } from './StatusMessage'
import { useAct } from './use-act'
import { useClearsToast } from './use-clears-toast'

export function AskHost() {
  const confirming = useSyncExternalStore(confirmations.subscribe, confirmations.current)
  const naming = useSyncExternalStore(names.subscribe, names.current)
  return (
    <>
      {confirming ? <ConfirmWindow key={`confirm-${confirming.id}`} {...confirming} /> : null}
      {naming ? <NameWindow key={`name-${naming.id}`} {...naming} /> : null}
    </>
  )
}

interface Shown<Question> {
  readonly id: number
  readonly open: boolean
  readonly question: Question
}

function useClosesOnBack(held: boolean, close: () => void) {
  useEffect(() => {
    if (held) return
    window.addEventListener('popstate', close)
    return () => window.removeEventListener('popstate', close)
  }, [held, close])
}

function ConfirmWindow({
  id,
  open,
  question,
}: Shown<AskingToConfirm & { readonly answer: (yes: boolean) => void }>) {
  const { t } = useTranslation('common')
  const { title, body, action, cancel, destructive = true, typed, mustAnswer, act } = question
  const [written, setWritten] = useState('')
  const field = useRef<HTMLElement>(null)
  const stay = useRef<HTMLButtonElement>(null)
  const { busy, problem, run } = useAct(act ?? (() => null), () => {
    question.answer(true)
    if (confirmations.current()?.id === id) confirmations.close()
  })
  const held = mustAnswer || busy
  useClosesOnBack(held, confirmations.close)
  useClearsToast(open)
  return (
    <AlertDialog
      open={open}
      onOpenChange={(next) => {
        if (!next && !held) confirmations.close()
      }}
      onOpenChangeComplete={(next) => {
        if (!next) handOnFocus(screenTitle)
      }}
    >
      <AlertDialogContent initialFocus={typed === undefined ? stay : field}>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription render={<div />}>{body}</AlertDialogDescription>
        </AlertDialogHeader>
        {typed === undefined ? null : (
          <Field
            ref={(node) => {
              field.current = node
            }}
            label={t('confirm.type', { expect: typed })}
            value={written}
            autoComplete="off"
            onChange={setWritten}
          />
        )}
        <StatusMessage look="line" title={problem} />
        <AlertDialogFooter>
          <AlertDialogCancel ref={stay} disabled={busy} onClick={() => confirmations.close()}>
            {cancel ?? t('confirm.cancel')}
          </AlertDialogCancel>
          <Button
            tone={destructive ? 'destructive' : 'primary'}
            size="large"
            waiting={busy}
            disabled={typed !== undefined && written.trim() !== typed}
            className="h-auto min-h-12 max-w-full min-w-0 flex-[1_1_6rem] py-2 whitespace-normal"
            onClick={run}
          >
            {action}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

function NameWindow({ id, open, question }: Shown<AskingName>) {
  const { start = '', title, label, action, icon, optional = false, save, ...field } = question
  const [name, setName] = useState(start)
  const { busy, problem, forget, run } = useAct(
    () => save(name.trim()),
    () => {
      if (names.current()?.id === id) names.close()
    },
  )
  useClosesOnBack(busy, names.close)
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) names.close()
      }}
      title={title}
      submit={{
        label: action,
        onSubmit: run,
        icon,
        disabled: !optional && name.trim() === '',
        busy,
        error: problem,
      }}
    >
      <Field
        {...field}
        holds="name"
        label={label}
        value={name}
        onChange={(next) => {
          setName(next)
          forget()
        }}
        onFocus={(event) => event.currentTarget.select()}
      />
    </Dialog>
  )
}
