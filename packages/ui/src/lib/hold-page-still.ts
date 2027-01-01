const still = (event: Event) => event.preventDefault()

export function holdPageStill(touched: EventTarget) {
  const release = () => {
    touched.removeEventListener('touchmove', still)
    touched.removeEventListener('touchend', release)
    touched.removeEventListener('touchcancel', release)
  }
  touched.addEventListener('touchmove', still, { passive: false })
  touched.addEventListener('touchend', release)
  touched.addEventListener('touchcancel', release)
}

const heard = () => undefined

export function keepTouchesCancelable() {
  window.addEventListener('touchmove', heard, { passive: false })
  return () => window.removeEventListener('touchmove', heard)
}
