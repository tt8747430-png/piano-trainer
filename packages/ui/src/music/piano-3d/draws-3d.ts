let drawn: boolean | undefined

function opensWebGl2(): boolean {
  if (typeof WebGL2RenderingContext === 'undefined') return false
  const context = document.createElement('canvas').getContext('webgl2')
  context?.getExtension('WEBGL_lose_context')?.loseContext()
  return context !== null
}

export const draws3D = (): boolean => (drawn ??= opensWebGl2())
