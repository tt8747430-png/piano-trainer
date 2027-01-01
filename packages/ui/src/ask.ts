import type { ReactNode } from 'react'
import type { ButtonIcon } from './Button'
import type { Problem } from './use-act'

export interface AskingToConfirm {
  readonly title: string
  readonly body: ReactNode
  readonly action: string
  readonly cancel?: string
  readonly destructive?: boolean
  readonly typed?: string
  readonly mustAnswer?: boolean
  readonly signal?: AbortSignal
  readonly act?: () => Problem | Promise<Problem>
  readonly actOnCancel?: () => Problem | Promise<Problem>
}

export interface AskingName {
  readonly title: string
  readonly label: string
  readonly action: string
  readonly icon?: ButtonIcon
  readonly start?: string
  readonly placeholder?: string
  readonly maxLength?: number
  readonly optional?: boolean
  readonly save: (name: string) => Problem | Promise<Problem>
}

interface Asked<Question> {
  readonly id: number
  readonly open: boolean
  readonly question: Question
}

function questions<Question>(onClose: (question: Question) => void = () => undefined) {
  let asked: Asked<Question> | null = null
  const listeners = new Set<() => void>()
  const set = (next: Asked<Question> | null) => {
    asked = next
    for (const listener of listeners) listener()
  }
  const close = () => {
    if (!asked?.open) return
    const { question } = asked
    set({ ...asked, open: false })
    onClose(question)
  }
  return {
    current: () => asked,
    subscribe(onChange: () => void) {
      listeners.add(onChange)
      return () => listeners.delete(onChange)
    },
    ask(question: Question) {
      close()
      set({ id: (asked?.id ?? 0) + 1, open: true, question })
    },
    close,
  }
}

export const confirmations = questions<
  AskingToConfirm & { readonly answer: (yes: boolean) => void }
>((question) => question.answer(false))

export const names = questions<AskingName>()

export const confirm = (question: AskingToConfirm): Promise<boolean> =>
  new Promise((answer) => {
    const asked = confirmations.current()
    if (question.signal?.aborted || (asked?.open && asked.question.mustAnswer)) return answer(false)
    const { signal } = question
    const answered = (yes: boolean) => {
      signal?.removeEventListener('abort', confirmations.close)
      answer(yes)
    }
    confirmations.ask({ ...question, answer: answered })
    signal?.addEventListener('abort', confirmations.close)
  })

export const askName = (question: AskingName): void => names.ask(question)
