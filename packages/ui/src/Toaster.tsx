import { Toast as BaseToast } from '@base-ui/react/toast'
import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { isTyping, keyHint, matches, useShortcutsPlatform, type Combo } from './lib/shortcuts'
import { handOnFocus, screenTitle } from './hand-on-focus'
import { Button } from './primitives/button'
import { Spinner } from './primitives/spinner'
import {
  Toast,
  ToastAction,
  ToastContent,
  ToastPortal,
  ToastProvider,
  ToastTitle,
  toast,
  useToastManager,
} from './primitives/toast'
import { UNDO } from './say'

const UNDO_KEYS: Combo = { code: 'KeyZ', mod: true }

function MessageAction({ undoes }: { undoes: boolean }) {
  const { t } = useTranslation('common')
  const mac = useShortcutsPlatform()
  const button = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (!undoes) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.isComposing || event.repeat) return
      if (isTyping(event.target) || !matches(event, UNDO_KEYS, mac)) return
      event.preventDefault()
      button.current?.click()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [undoes, mac])
  return (
    <ToastAction
      ref={button}
      title={undoes ? keyHint(t('undo'), UNDO_KEYS, mac) : undefined}
      render={
        <Button
          variant="ghost"
          onClick={() => handOnFocus(screenTitle)}
          className="px-3 text-sm text-play large-text:self-end hover:bg-inverse-foreground/10 active:bg-inverse-foreground/20 hover:text-play"
        />
      }
    />
  )
}

function Toasts() {
  const { toasts } = useToastManager()
  return toasts.map((each) => (
    <Toast
      key={each.id}
      toast={each}
      className="min-h-13 rounded-card border-0 lg:left-0 lg:mx-auto lg:min-h-10 lg:w-fit lg:max-w-full lg:rounded-control bg-inverse text-inverse-foreground shadow-none dark:ring-1 dark:ring-input data-starting-style:[transform:translateY(1rem)] data-starting-style:opacity-0 data-ending-style:opacity-0 data-ending-style:duration-quick [&[data-ending-style]:not([data-limited]):not([data-swipe-direction])]:[transform:translateY(0.5rem)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--focus-ring) focus-visible:outline-solid"
    >
      <ToastContent className="gap-2 py-1 pr-4 pl-4 has-[button]:pr-1 lg:pl-4 large-text:flex-col large-text:items-stretch large-text:gap-0 large-text:py-2">
        {each.type === 'loading' ? <Spinner className="size-5 shrink-0" /> : null}
        <ToastTitle className="line-clamp-2 min-w-0 flex-1 font-sans text-sm/5 font-normal hyphens-long-words wrap-break-word lg:text-sm large-text:line-clamp-4 large-text:flex-none large-text:pr-3" />
        {each.actionProps ? (
          <MessageAction undoes={each.type === UNDO && each.transitionStatus !== 'ending'} />
        ) : null}
      </ToastContent>
    </Toast>
  ))
}

export function Toaster() {
  const { t } = useTranslation('common')
  return (
    <ToastProvider toastManager={toast}>
      <ToastPortal>
        <BaseToast.Viewport
          data-slot="toast-viewport"
          aria-label={t('notifications')}
          className="pointer-events-none toast-column toast-foot z-toast print:hidden"
        >
          <Toasts />
        </BaseToast.Viewport>
      </ToastPortal>
    </ToastProvider>
  )
}
