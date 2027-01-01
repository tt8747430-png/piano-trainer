export function everyFrame(look: () => void): () => void {
  let frame = requestAnimationFrame(function follow() {
    frame = requestAnimationFrame(follow)
    look()
  })
  return () => cancelAnimationFrame(frame)
}
