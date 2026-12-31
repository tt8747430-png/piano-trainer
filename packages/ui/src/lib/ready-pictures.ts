type FindPicture = (facts: string) => Promise<string | undefined>

let find: FindPicture = () => Promise.resolve(undefined)

export function takeReadyPicturesFrom(made: FindPicture): void {
  find = made
}

export const readyPicture = (facts: string): Promise<string | undefined> =>
  find(facts).catch(() => undefined)
