const G3 = 55
const F4 = 65
const MOST = 0.7

export function clefFor(
  notes: readonly { readonly midi: number }[],
  staff: 'upper' | 'lower',
): 'treble' | 'bass' {
  const home = staff === 'upper' ? 'treble' : 'bass'
  if (notes.length === 0) return home
  const off = notes.filter((n) => (staff === 'upper' ? n.midi < G3 : n.midi > F4)).length
  if (off / notes.length < MOST) return home
  return staff === 'upper' ? 'bass' : 'treble'
}
