import { Link } from '@tanstack/react-router'
import type { ReactElement } from 'react'
import type { DraftListing } from '@/shared/api/content-editing'

export function editorLink({ kind, id }: Pick<DraftListing, 'kind' | 'id'>): ReactElement {
  switch (kind) {
    case 'piece':
      return <Link to="/edit/$pieceId" params={{ pieceId: id }} />
    case 'course':
      return <Link to="/courses/$courseId/edit" params={{ courseId: id }} />
    case 'journey':
      return <Link to="/levels/$levelId" params={{ levelId: id }} search={{ edit: true }} />
    case 'catalog':
      return <Link to="/courses" search={{ edit: true }} />
    case 'progression':
      return <Link to="/practice/progressions/$progressionId/edit" params={{ progressionId: id }} />
    case 'lesson': {
      const [courseId, lessonId] = id.split('/')
      return courseId && lessonId ? (
        <Link to="/courses/$courseId/$lessonId/edit" params={{ courseId, lessonId }} />
      ) : (
        <Link to="/lessons/$lessonId/edit" params={{ lessonId: id }} />
      )
    }
  }
}
