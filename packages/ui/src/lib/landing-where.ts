import {
  closestCenter,
  pointerWithin,
  type CollisionDetection,
  type UniqueIdentifier,
} from '@dnd-kit/core'

export const landingWhere =
  (lands: (active: UniqueIdentifier, over: UniqueIdentifier) => boolean): CollisionDetection =>
  (args) => {
    const open = {
      ...args,
      droppableContainers: args.droppableContainers.filter(({ id }) => lands(args.active.id, id)),
    }
    const under = pointerWithin(open)
    return under.length > 0 ? under : closestCenter(open)
  }
