import type { EngraverReply, EngraverRequest } from './engraver-messages'
import { engraveMei, loadEngraver } from './toolkit'

const reply = (message: EngraverReply) => self.postMessage(message)

self.onmessage = async (event: MessageEvent<EngraverRequest>) => {
  const request = event.data
  const { id } = request
  try {
    if ('warm' in request) await loadEngraver()
    const pages = 'warm' in request ? [] : await engraveMei(request.mei, request.options)
    reply({ id, pages })
  } catch (error) {
    reply({ id, error: String(error) })
  }
}
