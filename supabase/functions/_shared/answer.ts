const FROM_THE_APP = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info',
}

export const answer = (body: unknown, status = 200): Response =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', ...FROM_THE_APP },
  })

export function notPosted(request: Request): Response | null {
  if (request.method === 'OPTIONS') return answer({})
  return request.method === 'POST' ? null : answer({ error: 'method_not_allowed' }, 405)
}
