import { type NetOptions, serverError } from '../network'
import { requestsTo, answered, accepted, storableText, type Backend } from '../supabase'
import type { ChordSharePort, LivePlace, OnlineSheet, SheetLine } from './types'

const sheetTopic = (id: string) => `chord-sheet:${id}`
const CHANGED = 'changed'
const PLAYING = 'playing'

const isPlace = (value: unknown): value is LivePlace =>
  typeof value === 'object' &&
  value !== null &&
  'section' in value &&
  'index' in value &&
  typeof value.section === 'number' &&
  typeof value.index === 'number'

export function createSupabaseChordShare(backend: Backend, options?: NetOptions): ChordSharePort {
  const { ask, askSignedIn } = requestsTo(backend, options)
  return {
    share: (sheetKey, name, { body, style, tempo }, canEdit) =>
      askSignedIn(async (client) => {
        const data = answered(
          await client
            .from('shared_chord_sheets')
            .upsert(
              {
                sheet_key: sheetKey,
                name: storableText(name),
                body,
                style,
                tempo,
                can_edit: canEdit,
              },
              { onConflict: 'owner,sheet_key' },
            )
            .select('id')
            .single(),
        )
        return data.id
      }),
    setAccess: (id, canEdit) =>
      ask(async (client) => {
        accepted(
          await client.from('shared_chord_sheets').update({ can_edit: canEdit }).eq('id', id),
        )
      }),
    read: (id) =>
      ask(async (client): Promise<OnlineSheet | null> => {
        const data = answered(await client.rpc('read_shared_chord_sheet', { p_id: id }))
        const [row] = data
        return row
          ? {
              name: row.name,
              body: row.body,
              style: row.style,
              tempo: row.tempo,
              canEdit: row.can_edit,
              revision: row.revision,
              mine: row.mine,
            }
          : null
      }),
    write: (id, { body, style, tempo }) =>
      ask(async (client) => {
        const { data, error, status } = await client.rpc('write_shared_chord_sheet', {
          p_id: id,
          p_body: body,
          p_style: style,
          p_tempo: tempo,
        })
        if (error) throw serverError(error, status === 200 ? 403 : status)
        return data
      }),
    open(id, { onJoined, onChanged, onPlaying }): SheetLine {
      let closed = false
      let send: (place: LivePlace | null) => void = () => undefined
      let leave: () => void = () => undefined
      const connect = async () => {
        const client = await backend().catch(() => null)
        if (closed) return
        if (!client) {
          window.addEventListener('online', connect, { once: true })
          leave = () => window.removeEventListener('online', connect)
          return
        }
        const channel = client
          .channel(sheetTopic(id), { config: { broadcast: { self: false } } })
          .on('broadcast', { event: CHANGED }, ({ payload }) => {
            const revision: unknown = payload?.revision
            if (typeof revision === 'number') onChanged(revision)
          })
          .on('broadcast', { event: PLAYING }, ({ payload }) => {
            const place: unknown = payload?.place
            onPlaying(isPlace(place) ? place : null)
          })
          .subscribe((status) => {
            if (status === 'SUBSCRIBED') onJoined()
          })
        send = (place) =>
          void channel.send({ type: 'broadcast', event: PLAYING, payload: { place } })
        leave = () => void client.removeChannel(channel)
      }
      void connect()
      return {
        sendPlaying: (place) => send(place),
        close() {
          closed = true
          leave()
        },
      }
    },
  }
}
