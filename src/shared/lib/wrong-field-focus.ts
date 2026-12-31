import { elementIn } from '@piano/ui/lib'

export function startWrongFieldFocus(): () => void {
  const onSubmit = ({ target }: SubmitEvent) => {
    if (!(target instanceof HTMLFormElement)) return
    requestAnimationFrame(() => elementIn(target, '[aria-invalid="true"]', HTMLElement)?.focus())
  }
  document.addEventListener('submit', onSubmit, true)
  return () => document.removeEventListener('submit', onSubmit, true)
}
