export const answered = <T>(request: IDBRequest<T>) =>
  new Promise<T>((resolve, reject) => {
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })

export const committed = (transaction: IDBTransaction) =>
  new Promise<void>((resolve, reject) => {
    transaction.oncomplete = () => resolve()
    transaction.onerror = () => reject(transaction.error)
    transaction.onabort = () => reject(transaction.error)
  })

export function databaseOf(
  name: string,
  create: (database: IDBDatabase) => void,
  factory?: IDBFactory,
): () => Promise<IDBDatabase> {
  let opened: Promise<IDBDatabase> | null = null
  const forget = () => {
    opened = null
  }
  const open = async () => {
    const request = (factory ?? indexedDB).open(name, 1)
    request.onupgradeneeded = () => create(request.result)
    const database = await answered(request)
    database.onclose = forget
    return database
  }
  return () =>
    (opened ??= open().catch((error: unknown) => {
      forget()
      throw error
    }))
}
