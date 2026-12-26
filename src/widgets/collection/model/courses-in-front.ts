import type { Course } from '@/entities/course'

type Placed = Pick<Course, 'id' | 'lessonsAre'>

export function coursesInFront<T extends Placed>(
  courses: readonly T[],
  current: string | undefined,
): readonly T[] {
  const place = ({ id, lessonsAre }: T) => (id === current ? 0 : lessonsAre === 'gathered' ? 1 : 2)
  return courses.toSorted((a, b) => place(a) - place(b))
}
