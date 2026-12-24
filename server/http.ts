import { requireLocalCode, newCodes } from './access.ts'
import { createServer, type IncomingMessage, type ServerResponse } from 'node:http'
import { readFileSync } from 'node:fs'
import { identity, Problem, type Store } from './store.ts'

async function body(req: IncomingMessage): Promise<unknown> {
  if (req.headers['content-type']?.split(';')[0] !== 'application/json')
    throw new Problem(415, 'Expected JSON.')
  if (req.headers['sec-fetch-site'] === 'cross-site')
    throw new Problem(403, 'Open the app to save changes.')
  const parts: Buffer[] = []
  let size = 0
  for await (const chunk of req) {
    size += chunk.length
    if (size > 8192) throw new Problem(413, 'Please shorten your note.')
    parts.push(chunk)
  }
  try {
    return JSON.parse(Buffer.concat(parts).toString())
  } catch {
    throw new Problem(400, 'Invalid JSON.')
  }
}

function send(res: ServerResponse, status: number, data: unknown) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  })
  res.end(JSON.stringify(data))
}

export function createApp(store: Store, codes = newCodes()) {
  const authorise = requireLocalCode(codes)
  const files: Record<string, [string, string]> = {
    '/': ['index.html', 'text/html; charset=utf-8'],
    '/app.js': ['app.js', 'text/javascript; charset=utf-8'],
    '/app.css': ['app.css', 'text/css; charset=utf-8'],
    '/mark.svg': ['mark.svg', 'image/svg+xml'],
  }
  return createServer(async (req, res) => {
    try {
      const url = new URL(req.url || '/', 'http://localhost')
      res.setHeader('X-Content-Type-Options', 'nosniff')
      res.setHeader(
        'Content-Security-Policy',
        "default-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self' data:; img-src 'self' data:; object-src 'none'; base-uri 'none'",
      )
      if (req.method === 'GET' && url.pathname === '/api/state') {
        const who = identity(Object.fromEntries(url.searchParams))
        res.setHeader('Cache-Control', 'no-store')
        if (url.searchParams.get('since') === String(store.revision)) {
          res.writeHead(204)
          res.end()
          return
        }
        return send(res, 200, store.state(who))
      }
      if (req.method === 'POST' && url.pathname === '/api/act') {
        const input = await body(req)
        authorise(input)
        return send(res, 200, store.act(input))
      }
      if (req.method === 'GET' && Object.hasOwn(files, url.pathname)) {
        const [name, type] = files[url.pathname]
        const file = readFileSync(new URL('../dist/' + name, import.meta.url))
        res.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'no-cache' })
        res.end(file)
        return
      }
      send(res, 404, { error: 'Not found.' })
    } catch (error) {
      if (error instanceof Problem) return send(res, error.status, { error: error.message })
      console.error(error)
      send(res, 500, { error: 'Unable to complete the request. Check the server and retry.' })
    }
  })
}
