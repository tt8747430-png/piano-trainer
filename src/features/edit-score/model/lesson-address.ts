export const lessonAddress = (id: string, course: string | undefined): string =>
  course ? `${course}/${id}` : id
