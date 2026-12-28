import type { ScoreAnnotation } from '@piano/music/notation'
import { spaceOf, type ScoreLayout } from '@piano/ui/score'

export function CircledNotes({
  layout,
  marks,
}: {
  layout: ScoreLayout
  marks: readonly ScoreAnnotation[]
}) {
  const room = spaceOf(layout)
  const rings = marks.flatMap((mark) => {
    if (mark.kind !== 'circle') return []
    const heads = (layout.heads ?? []).filter(
      (head) => head.staff === mark.staff && head.tick === mark.at,
    )
    if (heads.length === 0) return []
    const left = Math.min(...heads.map((head) => head.left)) - room
    const top = Math.min(...heads.map((head) => head.top)) - room
    return [
      {
        key: `${mark.staff}-${mark.at}`,
        box: {
          left,
          top,
          width: Math.max(...heads.map((head) => head.right)) + room - left,
          height: Math.max(...heads.map((head) => head.bottom)) + room - top,
        },
      },
    ]
  })
  if (rings.length === 0) return null
  return (
    <div
      aria-hidden
      data-slot="circled-notes"
      className="pointer-events-none absolute inset-0 z-raised"
    >
      {rings.map(({ key, box }) => (
        <span key={key} className="absolute rounded-full border-2 border-link" style={box} />
      ))}
    </div>
  )
}
