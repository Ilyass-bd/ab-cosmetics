// Serves the shop (dist/) and one small API for the beauty helper.
import { advise, isMedical, limits, readRequest } from './advice.js'

const reply = (body, status = 200) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' } })

/** One IPv6 customer owns a whole block of addresses, so only the block is kept. */
const client = (request) => {
  const ip = request.headers.get('CF-Connecting-IP') ?? 'local'
  return ip.includes(':') ? ip.split(':').slice(0, 4).join(':') : ip
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url)
    if (url.pathname !== '/api/advice') return reply({ error: 'not_found' }, 404)
    if (request.method !== 'POST') return reply({ error: 'method' }, 405)
    // Other websites may not use the shop's helper.
    if (request.headers.get('Origin') !== url.origin) return reply({ error: 'origin' }, 403)

    try {
      if (!(await env.CLIENT_LIMIT.limit({ key: client(request) })).success) return reply({ error: 'busy' }, 429)

      if (Number(request.headers.get('Content-Length') ?? 0) > limits.bytes) return reply({ error: 'invalid' }, 413)
      const text = await request.text()
      if (text.length > limits.bytes) return reply({ error: 'invalid' }, 413)
      let body
      try { body = JSON.parse(text) } catch { /* answered below */ }
      const asked = readRequest(body)
      if (!asked) return reply({ error: 'invalid' }, 400)

      // The site shows its own fixed, translated advice to see a professional.
      if (asked.messages.some((m) => m.role === 'user' && isMedical(m.content))) return reply({ medical: true })

      if (!(await env.SHOP_LIMIT.limit({ key: 'all' })).success) return reply({ error: 'busy' }, 429)
      const answer = await advise(asked, env)
      return answer ? reply(answer) : reply({ error: 'unavailable' }, 502)
    } catch (error) {
      // For example the free daily allowance is used up. Never log what the client wrote.
      console.error('advice failed:', error?.message)
      return reply({ error: 'unavailable' }, 503)
    }
  },
}
