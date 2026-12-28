import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { useTranslation } from 'react-i18next'
import { confirmations, names, type AskingName, type AskingToConfirm } from './ask'
import { Dialog } from './Dialog'
import { Field } from './Field'
import { handOnFocus, screenTitle } from './hand-on-focus'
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
import { StatusMessage } from './StatusMessage'
import { useClearsToast } from './use-clears-toast'

export function AskHost() {
  const confirming = useSyncExternalStore(confirmations.subscribe, confirmations.current)
  const naming = useSyncExternalStore(names.subscribe, names.current)
  useEffect(() => {
    window.addEventListener('popstate', names.close)
    return () => window.removeEventListener('popstate', names.close)
  }, [])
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

function useAct(act: () => string | null | Promise<string | null>, done: () => void) {
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)
  const run = async () => {
    setBusy(true)
    setProblem(null)
    try {
      const said = await act()
      if (said === null) done()
      else setProblem(said)
    } finally {
      setBusy(false)
    }
  }
  return { busy, problem, forget: () => setProblem(null), run: () => void run() }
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
  useEffect(() => {
    if (held) return
    window.addEventListener('popstate', confirmations.close)
    return () => window.removeEventListener('popstate', confirmations.close)
  }, [held])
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
          <AlertDialogAction
            variant={destructive ? 'destructive' : 'default'}
            disabled={busy || (typed !== undefined && written.trim() !== typed)}
            onClick={run}
          >
            {action}
          </AlertDialogAction>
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
