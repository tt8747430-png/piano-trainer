export function spectrum(samples: Float32Array): Float32Array {
  const size = samples.length
  const re = new Float64Array(size)
  const im = new Float64Array(size)
  for (let i = 0, j = 0; i < size; i += 1) {
    re[j] = (samples[i] ?? 0) * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (size - 1)))
    let bit = size >> 1
    while (j & bit) {
      j ^= bit
      bit >>= 1
    }
    j |= bit
  }
  for (let span = 2; span <= size; span *= 2) {
    const half = span / 2
    for (let k = 0; k < half; k += 1) {
      const cos = Math.cos((-2 * Math.PI * k) / span)
      const sin = Math.sin((-2 * Math.PI * k) / span)
      for (let a = k; a < size; a += span) {
        const b = a + half
        const x = (re[b] ?? 0) * cos - (im[b] ?? 0) * sin
        const y = (re[b] ?? 0) * sin + (im[b] ?? 0) * cos
        re[b] = (re[a] ?? 0) - x
        im[b] = (im[a] ?? 0) - y
        re[a] = (re[a] ?? 0) + x
        im[a] = (im[a] ?? 0) + y
      }
    }
  }
  return Float32Array.from({ length: size / 2 }, (_, bin) => Math.hypot(re[bin] ?? 0, im[bin] ?? 0))
}
