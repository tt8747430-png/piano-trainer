export function swallowLift() {
  const stop = () => {
    window.removeEventListener('click', swallow, true)
    window.removeEventListener('pointerdown', stop, true)
  }
  const swallow = (event: MouseEvent) => {
    if (event.detail === 0) return
    event.preventDefault()
    event.stopPropagation()
    stop()
  }
  window.addEventListener('click', swallow, true)
  window.addEventListener('pointerdown', stop, true)
}
