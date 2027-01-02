import { useRef, useState, useSyncExternalStore } from 'react'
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
import { useClosesOnBack } from './use-closes-on-back'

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

function ConfirmWindow({
  id,
  open,
  question,
}: Shown<AskingToConfirm & { readonly answer: (yes: boolean) => void }>) {
  const { t } = useTranslation('common')
  const {
    title,
    body,
    action,
    cancel,
    destructive = true,
    typed,
    mustAnswer,
    act,
    actOnCancel,
  } = question
  const [written, setWritten] = useState('')
  const field = useRef<HTMLElement>(null)
  const stay = useRef<HTMLButtonElement>(null)
  const closeThis = () => {
    if (confirmations.current()?.id === id) confirmations.close()
  }
  const accepting = useAct(act ?? (() => null), () => {
    question.answer(true)
    closeThis()
  })
  const refusing = useAct(actOnCancel ?? (() => null), closeThis)
  const busy = accepting.busy || refusing.busy
  const held = mustAnswer || busy
  const ready = !busy && (typed === undefined || written.trim() === typed)
  const accept = () => {
    refusing.forget()
    accepting.run()
  }
  useClosesOnBack(!held, confirmations.close)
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
          <form
            onSubmit={(event) => {
              event.preventDefault()
              if (ready) accept()
            }}
          >
            <Field
              className="pt-2"
              ref={(node) => {
                field.current = node
              }}
              label={t('confirm.type', { expect: typed })}
              value={written}
              autoComplete="off"
              onChange={setWritten}
            />
          </form>
        )}
        <StatusMessage look="line" title={accepting.problem ?? refusing.problem} />
        <AlertDialogFooter>
          <AlertDialogCancel
            ref={stay}
            disabled={busy}
            onClick={() => {
              accepting.forget()
              if (actOnCancel) refusing.run()
              else confirmations.close()
            }}
          >
            {cancel ?? t('confirm.cancel')}
          </AlertDialogCancel>
          <Button
            tone={destructive ? 'destructive' : 'primary'}
            size="large"
            waiting={accepting.busy}
            disabled={!ready && !accepting.busy}
            className="h-auto min-h-12 max-w-full min-w-0 flex-auto py-2 whitespace-normal"
            onClick={accept}
          >
            {action}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

function NameWindow({ id, open, question }: Shown<AskingName>) {
  const { t } = useTranslation('common')
  const { start = '', title, label, action, icon, optional = false, save, ...field } = question
  const [name, setName] = useState(start)
  const { busy, problem, forget, run } = useAct(
    () => save(name.trim()),
    () => {
      if (names.current()?.id === id) names.close()
    },
  )
  useClosesOnBack(!busy, names.close)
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
        reason: !optional && name.trim() === '' ? t('notYet.name') : undefined,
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
